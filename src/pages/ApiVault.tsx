
import { useEffect, useRef, useState } from "react";
import { QueryClient, QueryClientProvider, useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import MainLayout from "@/layouts/MainLayout";
import { getSupabaseClient } from "@/lib/supabase";
import { decryptVaultSecret, encryptVaultSecret, isVaultEncrypted } from "@/lib/vaultCrypto";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Eye, EyeOff, Lock, Plus, Search, Trash2, Key, Shield } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

// Define the API key type
interface ApiKey {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
}

const VAULT_VERIFIER_PLAINTEXT = "onestopdev-api-vault-key-v1";
const VAULT_UNLOCK_TIMEOUT_MS = 5 * 60 * 1000;
const EMPTY_NEW_API_KEY = {
  name: "",
  description: "",
  key_value: "",
};

const ApiVault = () => {
  const { user, isLoading: isAuthLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [newApiKey, setNewApiKey] = useState(EMPTY_NEW_API_KEY);
  const [revealedKeyIds, setRevealedKeyIds] = useState<Set<string>>(new Set());
  const [revealedKeyValues, setRevealedKeyValues] = useState<Record<string, string>>({});
  const revealTimeoutsRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const vaultLockTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [addPassphrase, setAddPassphrase] = useState("");
  const [addPassphraseConfirm, setAddPassphraseConfirm] = useState("");
  const [verifiedPassphrase, setVerifiedPassphrase] = useState<string | null>(null);
  const [unlockDialogOpen, setUnlockDialogOpen] = useState(false);
  const [unlockPassphrase, setUnlockPassphrase] = useState("");
  const [unlockPassphraseConfirm, setUnlockPassphraseConfirm] = useState("");
  const [unlocking, setUnlocking] = useState(false);
  const [pendingReveal, setPendingReveal] = useState<{ keyId: string; payload: string } | null>(null);
  const hasVaultVerifier = typeof user?.user_metadata?.vault_key_verifier === "string" && user.user_metadata.vault_key_verifier.length > 0;

  const clearRevealedKeys = () => {
    Object.values(revealTimeoutsRef.current).forEach(clearTimeout);
    revealTimeoutsRef.current = {};
    setRevealedKeyIds(new Set());
    setRevealedKeyValues({});
  };

  const lockVault = (notify = false) => {
    if (vaultLockTimeoutRef.current) {
      clearTimeout(vaultLockTimeoutRef.current);
      vaultLockTimeoutRef.current = null;
    }
    setVerifiedPassphrase(null);
    clearRevealedKeys();
    setPendingReveal(null);
    setUnlockPassphrase("");
    setUnlockPassphraseConfirm("");
    setUnlockDialogOpen(false);
    setAddPassphrase("");
    setAddPassphraseConfirm("");
    setNewApiKey(EMPTY_NEW_API_KEY);
    setShowAddDialog(false);
    if (notify) {
      toast({
        title: "Vault locked",
        description: "Revealed keys and sensitive drafts were cleared.",
      });
    }
  };

  const resetAddDialog = () => {
    setNewApiKey(EMPTY_NEW_API_KEY);
    setAddPassphrase("");
    setAddPassphraseConfirm("");
  };

  const closeAddDialog = () => {
    resetAddDialog();
    setShowAddDialog(false);
  };

  const closeUnlockDialog = () => {
    setUnlockDialogOpen(false);
    setPendingReveal(null);
    setUnlockPassphrase("");
    setUnlockPassphraseConfirm("");
  };

  const handleAddDialogOpenChange = (open: boolean) => {
    if (!open) resetAddDialog();
    setShowAddDialog(open);
  };

  useEffect(() => () => {
    Object.values(revealTimeoutsRef.current).forEach(clearTimeout);
    if (vaultLockTimeoutRef.current) clearTimeout(vaultLockTimeoutRef.current);
  }, []);

  const unlockVault = async (passphrase: string): Promise<string> => {
    if (passphrase.length < 12) {
      throw new Error("Vault passphrase must be at least 12 characters");
    }
    if (verifiedPassphrase === passphrase) return passphrase;

    const verifier = user?.user_metadata?.vault_key_verifier;
    if (typeof verifier === "string" && verifier) {
      const verifierPlaintext = await decryptVaultSecret(verifier, passphrase);
      if (verifierPlaintext !== VAULT_VERIFIER_PLAINTEXT) {
        throw new Error("Incorrect vault passphrase");
      }
    } else {
      const encryptedVerifier = await encryptVaultSecret(VAULT_VERIFIER_PLAINTEXT, passphrase);
      const { error: verifierError } = await (await getSupabaseClient()).auth.updateUser({
        data: { vault_key_verifier: encryptedVerifier },
      });
      if (verifierError) {
        throw new Error(`Unable to initialize encrypted vault: ${verifierError.message}`);
      }
    }

    if (vaultLockTimeoutRef.current) clearTimeout(vaultLockTimeoutRef.current);
    setVerifiedPassphrase(passphrase);
    // Keep the passphrase only in memory and only for a bounded period. The
    // verifier in Supabase is ciphertext, so a later lock never discards the
    // ability to unlock again with the same passphrase.
    vaultLockTimeoutRef.current = setTimeout(() => lockVault(), VAULT_UNLOCK_TIMEOUT_MS);
    return passphrase;
  };

  const decryptAndMigrate = async (keyId: string, payload: string, passphrase: string): Promise<string> => {
    if (isVaultEncrypted(payload)) {
      return decryptVaultSecret(payload, passphrase);
    }

    // Legacy rows predate field-level encryption. Re-encrypt them before
    // revealing so opening an old key once completes its migration.
    const encrypted = await encryptVaultSecret(payload, passphrase);
    const { error } = await (await getSupabaseClient())
      .from("api_keys")
      .update({ key_value: encrypted })
      .eq("id", keyId)
      .eq("user_id", user!.id);
    if (error) {
      throw new Error(`Unable to migrate legacy key to encrypted storage: ${error.message}`);
    }
    return payload;
  };

  const revealPlaintextKey = (keyId: string, plaintext: string) => {
    setRevealedKeyValues((prev) => ({ ...prev, [keyId]: plaintext }));
    setRevealedKeyIds((prev) => new Set(prev).add(keyId));

    if (revealTimeoutsRef.current[keyId]) clearTimeout(revealTimeoutsRef.current[keyId]);
    revealTimeoutsRef.current[keyId] = setTimeout(() => hideKey(keyId), 30000);
  };

  const handleUnlockAndReveal = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!pendingReveal) return;
    setUnlocking(true);
    try {
      if (!hasVaultVerifier && unlockPassphrase !== unlockPassphraseConfirm) {
        throw new Error("Vault passphrase confirmation does not match");
      }
      const passphrase = await unlockVault(unlockPassphrase);
      const plaintext = await decryptAndMigrate(pendingReveal.keyId, pendingReveal.payload, passphrase);
      revealPlaintextKey(pendingReveal.keyId, plaintext);
      setUnlockDialogOpen(false);
      setPendingReveal(null);
      setUnlockPassphrase("");
      setUnlockPassphraseConfirm("");
    } catch (error) {
      toast({
        title: "Unable to unlock vault",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive",
      });
    } finally {
      setUnlocking(false);
    }
  };

  // Query to fetch the user's API keys
  const {
    data: apiKeys,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["apiKeys", user?.id],
    queryFn: async () => {
      if (!user) return [];

      const { data, error } = await (await getSupabaseClient())
        .from("api_keys")
        // Never download every stored secret during the routine list view.
        // Values are fetched one at a time only when the user explicitly reveals them.
        .select("id,name,description,created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching API keys:", error);
        throw new Error(error.message);
      }

      return data as ApiKey[];
    },
    enabled: !!user,
  });

  // Mutation to add a new API key
  const addApiKeyMutation = useMutation({
    mutationFn: async () => {
      // Keep plaintext out of mutation variables: TanStack retains variables in
      // the mutation cache after completion, while this snapshot is only the
      // form state already needed for the active save operation.
      const newKey = { ...newApiKey };
      const passphrase = verifiedPassphrase || addPassphrase;
      if (!verifiedPassphrase && !hasVaultVerifier && passphrase !== addPassphraseConfirm) {
        throw new Error("Vault passphrase confirmation does not match");
      }
      const unlockedPassphrase = await unlockVault(passphrase);
      const encryptedValue = await encryptVaultSecret(newKey.key_value, unlockedPassphrase);

      const { data, error } = await (await getSupabaseClient())
        .from("api_keys")
        .insert([
          {
            user_id: user!.id,
            name: newKey.name,
            description: newKey.description || null,
            key_value: encryptedValue,
          },
        ])
        .select();

      if (error) {
        console.error("Error adding API key:", error);
        throw new Error(error.message);
      }

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["apiKeys", user?.id] });
      setNewApiKey({ name: "", description: "", key_value: "" });
      setAddPassphrase("");
      setAddPassphraseConfirm("");
      setShowAddDialog(false);
      toast({
        title: "API key added",
        description: "Your API key has been securely stored.",
      });
    },
    onError: (error) => {
      console.error("Mutation error:", error);
      toast({
        title: "Failed to add API key",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive",
      });
    },
  });

  // Mutation to delete an API key
  const deleteApiKeyMutation = useMutation({
    mutationFn: async (keyId: string) => {
      const { error } = await (await getSupabaseClient())
        .from("api_keys")
        .delete()
        .eq("id", keyId)
        .eq("user_id", user!.id);

      if (error) {
        console.error("Error deleting API key:", error);
        throw new Error(error.message);
      }

      return keyId;
    },
    onSuccess: (keyId) => {
      queryClient.invalidateQueries({ queryKey: ["apiKeys", user?.id] });
      toast({
        title: "API key deleted",
        description: "Your API key has been removed.",
      });
      // Remove from revealed keys if it was revealed
      if (revealedKeyIds.has(keyId)) {
        const newSet = new Set(revealedKeyIds);
        newSet.delete(keyId);
        setRevealedKeyIds(newSet);
      }
      setRevealedKeyValues((prev) => {
        const next = { ...prev };
        delete next[keyId];
        return next;
      });
      if (revealTimeoutsRef.current[keyId]) {
        clearTimeout(revealTimeoutsRef.current[keyId]);
        delete revealTimeoutsRef.current[keyId];
      }
    },
    onError: (error) => {
      toast({
        title: "Failed to delete API key",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive",
      });
    },
  });

  // Handle adding a new API key
  const handleAddApiKey = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newApiKey.name || !newApiKey.key_value) {
      toast({
        title: "Missing information",
        description: "Please provide both a name and an API key value.",
        variant: "destructive",
      });
      return;
    }
    addApiKeyMutation.mutate();
  };

  const hideKey = (keyId: string) => {
    setRevealedKeyIds((prev) => {
      const updated = new Set(prev);
      updated.delete(keyId);
      return updated;
    });
    setRevealedKeyValues((prev) => {
      const next = { ...prev };
      delete next[keyId];
      return next;
    });
    if (revealTimeoutsRef.current[keyId]) {
      clearTimeout(revealTimeoutsRef.current[keyId]);
      delete revealTimeoutsRef.current[keyId];
    }
  };

  // Fetch and reveal one API key value on demand. Keeping secrets out of the
  // routine list response reduces exposure to browser extensions, XSS impact,
  // accidental screen sharing, and client-side memory scraping.
  const toggleRevealKey = async (keyId: string) => {
    if (revealedKeyIds.has(keyId)) {
      hideKey(keyId);
      return;
    }

    try {
      const { data, error } = await (await getSupabaseClient())
        .from("api_keys")
        .select("key_value")
        .eq("id", keyId)
        .eq("user_id", user.id)
        .single();

      if (error || typeof data?.key_value !== "string") {
        throw new Error(error?.message || "Unable to load API key");
      }

      if (!verifiedPassphrase) {
        setPendingReveal({ keyId, payload: data.key_value });
        setUnlockDialogOpen(true);
        return;
      }

      const plaintext = await decryptAndMigrate(keyId, data.key_value, verifiedPassphrase);
      revealPlaintextKey(keyId, plaintext);
    } catch (error) {
      toast({
        title: "Failed to reveal API key",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive",
      });
    }
  };

  // Filter API keys based on search query
  const filteredApiKeys = apiKeys?.filter(
    (key) =>
      key.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (key.description && key.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  if (isAuthLoading) {
    return (
      <MainLayout>
        <div className="container mx-auto px-4 py-10">
          <div className="flex justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (!user) {
    return (
      <MainLayout>
        <div className="container mx-auto px-4 py-10">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl font-bold mb-4">API Vault</h1>
            <p className="text-muted-foreground mb-6">
              Please log in to access your secure API key storage.
            </p>
            <Button onClick={() => window.location.href = "/login"}>
              Log In to Continue
            </Button>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-10">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
            <div>
              <h1 className="text-4xl font-bold mb-2">API Vault</h1>
              <p className="text-muted-foreground">
    Store and manage your API keys
              </p>
            </div>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row md:mt-0">
              {(verifiedPassphrase || revealedKeyIds.size > 0) && (
                <Button variant="outline" onClick={() => lockVault(true)}>
                  <Lock className="mr-2 h-4 w-4" />
                  Lock vault
                </Button>
              )}
              <Dialog open={showAddDialog} onOpenChange={handleAddDialogOpenChange}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Add New API Key
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add New API Key</DialogTitle>
                    <DialogDescription>
                      Store your API key encrypted with your personal vault passphrase.
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleAddApiKey}>
                    <div className="grid gap-4 py-4">
                      <div className="space-y-2">
                        <label htmlFor="name" className="text-sm font-medium">
                          Name
                        </label>
                        <Input
                          id="name"
                          value={newApiKey.name}
                          onChange={(e) => setNewApiKey({ ...newApiKey, name: e.target.value })}
                          placeholder="e.g. OpenAI API Key"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <label htmlFor="description" className="text-sm font-medium">
                          Description (Optional)
                        </label>
                        <Textarea
                          id="description"
                          value={newApiKey.description}
                          onChange={(e) => setNewApiKey({ ...newApiKey, description: e.target.value })}
                          placeholder="What is this API key used for?"
                          rows={3}
                        />
                      </div>
                      <div className="space-y-2">
                        <label htmlFor="key_value" className="text-sm font-medium">
                          API Key Value
                        </label>
                        <Input
                          id="key_value"
                          value={newApiKey.key_value}
                          onChange={(e) => setNewApiKey({ ...newApiKey, key_value: e.target.value })}
                          placeholder="sk_live_..."
                          type="password"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <label htmlFor="vault_passphrase" className="text-sm font-medium">
                          Vault Passphrase
                        </label>
                        <Input
                          id="vault_passphrase"
                          value={addPassphrase}
                          onChange={(e) => setAddPassphrase(e.target.value)}
                          placeholder={verifiedPassphrase ? "Vault already unlocked" : "At least 12 characters"}
                          type="password"
                          required={!verifiedPassphrase}
                          disabled={!!verifiedPassphrase}
                        />
                        {!verifiedPassphrase && !hasVaultVerifier && (
                          <Input
                            id="vault_passphrase_confirm"
                            value={addPassphraseConfirm}
                            onChange={(e) => setAddPassphraseConfirm(e.target.value)}
                            placeholder="Confirm new vault passphrase"
                            type="password"
                            required
                          />
                        )}
                        <p className="text-xs text-muted-foreground">
                          Keys are encrypted in your browser before storage. This passphrase is never saved. The unlocked state expires after 5 minutes, hiding revealed keys and clearing sensitive drafts; losing the passphrase makes stored keys unrecoverable.
                        </p>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" type="button" onClick={closeAddDialog}>
                        Cancel
                      </Button>
                      <Button type="submit" disabled={addApiKeyMutation.isPending}>
                        {addApiKeyMutation.isPending ? (
                          <>
                            <span className="h-4 w-4 mr-2 animate-spin rounded-full border-2 border-current border-t-transparent" />
                            Saving...
                          </>
                        ) : (
                          "Save API Key"
                        )}
                      </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {/* Search bar */}
          <div className="relative mb-6">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search your API keys..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* API Keys List */}
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Card key={i}>
                  <CardHeader className="pb-2">
                    <Skeleton className="h-5 w-1/3" />
                    <Skeleton className="h-4 w-2/3" />
                  </CardHeader>
                  <CardContent>
                    <Skeleton className="h-10 w-full" />
                  </CardContent>
                  <CardFooter>
                    <Skeleton className="h-9 w-20 mr-2" />
                    <Skeleton className="h-9 w-20" />
                  </CardFooter>
                </Card>
              ))}
            </div>
          ) : isError ? (
            <Card className="border-destructive">
              <CardHeader>
                <CardTitle className="text-destructive">Error Loading API Keys</CardTitle>
                <CardDescription>
                  {error instanceof Error ? error.message : "An unknown error occurred"}
                </CardDescription>
              </CardHeader>
              <CardFooter>
                <Button variant="outline" onClick={() => queryClient.invalidateQueries({ queryKey: ["apiKeys", user?.id] })}>
                  Retry
                </Button>
              </CardFooter>
            </Card>
          ) : filteredApiKeys && filteredApiKeys.length > 0 ? (
            <div className="space-y-4">
              {filteredApiKeys.map((apiKey) => (
                <Card key={apiKey.id} className="overflow-hidden">
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="flex items-center">
                          <Key className="h-4 w-4 mr-2 text-primary" />
                          {apiKey.name}
                        </CardTitle>
                        {apiKey.description && (
                          <CardDescription className="mt-1">
                            {apiKey.description}
                          </CardDescription>
                        )}
                      </div>
                      <div className="flex items-center text-xs text-muted-foreground">
                        <Shield className="h-3 w-3 mr-1" />
                        <span>
                          {new Date(apiKey.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="p-3 bg-muted rounded-md flex items-center justify-between">
                      <div className="font-mono text-sm truncate max-w-[calc(100%-80px)]">
                        {revealedKeyIds.has(apiKey.id)
                          ? revealedKeyValues[apiKey.id] || "Loading..."
                          : "••••••••••••"}
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleRevealKey(apiKey.id)}
                        title={revealedKeyIds.has(apiKey.id) ? "Hide API Key" : "Reveal API Key"}
                      >
                        {revealedKeyIds.has(apiKey.id) ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </CardContent>
                  <CardFooter className="flex justify-end">
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="destructive" size="sm">
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This action cannot be undone. The API key will be permanently deleted from your vault.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => deleteApiKeyMutation.mutate(apiKey.id)}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </CardFooter>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>No API Keys Found</CardTitle>
                <CardDescription>
                  {searchQuery
                    ? "No API keys match your search query."
                    : "You haven't added any API keys yet."}
                </CardDescription>
              </CardHeader>
              <CardFooter>
                {searchQuery ? (
                  <Button variant="outline" onClick={() => setSearchQuery("")}>
                    Clear Search
                  </Button>
                ) : (
                  <Button onClick={() => setShowAddDialog(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Your First API Key
                  </Button>
                )}
              </CardFooter>
            </Card>
          )}
        </div>

        <Dialog open={unlockDialogOpen} onOpenChange={(open) => {
          if (open) {
            setUnlockDialogOpen(true);
          } else {
            closeUnlockDialog();
          }
        }}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Unlock API Vault</DialogTitle>
              <DialogDescription>
                {hasVaultVerifier
                  ? "Enter your vault passphrase to decrypt this key. The passphrase is verified locally, never stored, and auto-locks after 5 minutes by hiding revealed keys and clearing sensitive drafts."
                  : "Create a vault passphrase for encrypted storage. It is never saved and cannot be recovered if forgotten."}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleUnlockAndReveal}>
              <div className="py-4">
                <div className="space-y-3">
                  <Input
                    value={unlockPassphrase}
                    onChange={(event) => setUnlockPassphrase(event.target.value)}
                    placeholder={hasVaultVerifier ? "Vault passphrase" : "Create vault passphrase"}
                    type="password"
                    required
                    autoFocus
                  />
                  {!hasVaultVerifier && (
                    <Input
                      value={unlockPassphraseConfirm}
                      onChange={(event) => setUnlockPassphraseConfirm(event.target.value)}
                      placeholder="Confirm new vault passphrase"
                      type="password"
                      required
                    />
                  )}
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" type="button" onClick={closeUnlockDialog}>
                  Cancel
                </Button>
                <Button type="submit" disabled={unlocking}>
                  {unlocking ? "Unlocking..." : "Unlock and Reveal"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
};

const apiVaultQueryClient = new QueryClient();

const ApiVaultPage = () => (
  <QueryClientProvider client={apiVaultQueryClient}>
    <ApiVault />
  </QueryClientProvider>
);

export default ApiVaultPage;
