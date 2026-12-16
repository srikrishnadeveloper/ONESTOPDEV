import { Link } from "react-router-dom";
import { User } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { User as SupabaseUser } from "@supabase/supabase-js";
import {
  Avatar,
  AvatarImage,
  AvatarFallback
} from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Profile {
  avatar_url?: string | null;
  username?: string | null;
  full_name?: string | null;
  provider?: string | null;
}

interface UserMenuProps {
  user: SupabaseUser;
  profile: Profile | null;
  signOut: () => Promise<void>;
}

const UserMenu: React.FC<UserMenuProps> = ({ user, profile, signOut }) => (
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <Button variant="ghost" size="icon" className="relative rounded-full">
        <Avatar className="h-8 w-8">
          {profile?.avatar_url ? (
            <AvatarImage src={profile.avatar_url} alt={profile.username || "User"} />
          ) : (
            <AvatarFallback>
              {profile?.username?.charAt(0).toUpperCase() || user.email?.charAt(0).toUpperCase() || "U"}
            </AvatarFallback>
          )}
        </Avatar>
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end">
      <div className="flex items-center justify-start gap-2 p-2">
        <div className="flex flex-col space-y-1 leading-none">
          {profile?.full_name && (
            <p className="font-medium">{profile.full_name}</p>
          )}
          {profile?.username && !profile?.full_name && (
            <p className="font-medium">{profile.username}</p>
          )}
          {user.email && (
            <p className="text-sm text-muted-foreground">
              {user.email}
            </p>
          )}
          {profile?.provider && (
            <p className="text-xs text-muted-foreground">
              via {profile.provider}
            </p>
          )}
        </div>
      </div>
      <DropdownMenuSeparator />
      <DropdownMenuItem asChild>
        <Link to="/profile">
          <User className="mr-2 h-4 w-4" />
          Profile
        </Link>
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem
        className="text-destructive focus:text-destructive"
        onSelect={(e) => {
          e.preventDefault();
          signOut();
        }}
      >
        Log out
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
);

export default UserMenu;
