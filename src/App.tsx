
import { Toaster } from "@/components/ui/toaster";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "@/providers/ThemeProvider";
import { AuthProvider } from "@/hooks/useAuth";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useRouteSeo } from "@/hooks/useRouteSeo";

// Pages
import { lazy, Suspense } from "react";
import Index from "./pages/Index";
const RegexTester = lazy(() => import("./pages/RegexTester"));
const JwtDecoder = lazy(() => import("./pages/JwtDecoder"));
const CronExplainer = lazy(() => import("./pages/CronExplainer"));
const UnixTimestampConverter = lazy(() => import("./pages/UnixTimestampConverter"));
const HashGenerator = lazy(() => import("./pages/HashGenerator"));
const PasswordGenerator = lazy(() => import("./pages/PasswordGenerator"));
const UrlEncoderDecoder = lazy(() => import("./pages/UrlEncoderDecoder"));
const NumberBaseConverter = lazy(() => import("./pages/NumberBaseConverter"));
const ChmodCalculator = lazy(() => import("./pages/ChmodCalculator"));
const TextDiffTool = lazy(() => import("./pages/TextDiffTool"));
const MarkdownTableFormatter = lazy(() => import("./pages/MarkdownTableFormatter"));
const InvisibleCharInspector = lazy(() => import("./pages/InvisibleCharInspector"));
const UrlParser = lazy(() => import("./pages/UrlParser"));
const CssUnitConverter = lazy(() => import("./pages/CssUnitConverter"));
const JsonSchemaInfer = lazy(() => import("./pages/JsonSchemaInfer"));
const XmlFormatter = lazy(() => import("./pages/XmlFormatter"));
const TextStatistics = lazy(() => import("./pages/TextStatistics"));
const HtmlEntitiesTool = lazy(() => import("./pages/HtmlEntitiesTool"));
const SlugGenerator = lazy(() => import("./pages/SlugGenerator"));
const SpecificityCalculator = lazy(() => import("./pages/SpecificityCalculator"));
const NthChildTester = lazy(() => import("./pages/NthChildTester"));
const StringEscapeTool = lazy(() => import("./pages/StringEscapeTool"));
const SemverTester = lazy(() => import("./pages/SemverTester"));
const Utf8Inspector = lazy(() => import("./pages/Utf8Inspector"));
const CssClampGenerator = lazy(() => import("./pages/CssClampGenerator"));
const ColorBlindSimulator = lazy(() => import("./pages/ColorBlindSimulator"));
const YamlJsonConverter = lazy(() => import("./pages/YamlJsonConverter"));
const CubicBezierTool = lazy(() => import("./pages/CubicBezierTool"));
const HtmlMarkdownConverter = lazy(() => import("./pages/HtmlMarkdownConverter"));
const ConventionalCommitValidator = lazy(() => import("./pages/ConventionalCommitValidator"));
const JsonSchemaValidator = lazy(() => import("./pages/JsonSchemaValidator"));
const FileChecksumVerifier = lazy(() => import("./pages/FileChecksumVerifier"));
const SqlFormatter = lazy(() => import("./pages/SqlFormatter"));
const UnicodeNormalizationInspector = lazy(() => import("./pages/UnicodeNormalizationInspector"));
const JsonPathTester = lazy(() => import("./pages/JsonPathTester"));
const IpSubnetCalculator = lazy(() => import("./pages/IpSubnetCalculator"));
const DotenvParser = lazy(() => import("./pages/DotenvParser"));
const PunycodeConverter = lazy(() => import("./pages/PunycodeConverter"));
const TomlJsonConverter = lazy(() => import("./pages/TomlJsonConverter"));
const Ipv6Tool = lazy(() => import("./pages/Ipv6Tool"));
const RobotsTxtTester = lazy(() => import("./pages/RobotsTxtTester"));
const MimeTypeLookup = lazy(() => import("./pages/MimeTypeLookup"));
const MarkdownSlugger = lazy(() => import("./pages/MarkdownSlugger"));
const CronNextRuns = lazy(() => import("./pages/CronNextRuns"));
const UserAgentParser = lazy(() => import("./pages/UserAgentParser"));
const HmacGenerator = lazy(() => import("./pages/HmacGenerator"));
const TimezoneConverter = lazy(() => import("./pages/TimezoneConverter"));
const MarkdownTocGenerator = lazy(() => import("./pages/MarkdownTocGenerator"));
const LineTools = lazy(() => import("./pages/LineTools"));
const JsoncConverter = lazy(() => import("./pages/JsoncConverter"));
const SvgPlaceholder = lazy(() => import("./pages/SvgPlaceholder"));
const ColorConverter = lazy(() => import("./pages/ColorConverter"));
const JsonCsvConverter = lazy(() => import("./pages/JsonCsvConverter"));
const ContrastChecker = lazy(() => import("./pages/ContrastChecker"));
const NotFound = lazy(() => import("./pages/NotFound"));
const ColorPaletteTool = lazy(() => import("./pages/ColorPaletteTool"));
const ApiHub = lazy(() => import("./pages/ApiHub"));
const AiHub = lazy(() => import("./pages/AiHub"));
const Login = lazy(() => import("./pages/Login"));
const Profile = lazy(() => import("./pages/Profile"));
const ApiVault = lazy(() => import("./pages/ApiVault"));
const DeveloperTools = lazy(() => import("./pages/DeveloperTools"));
const ToolsIndex = lazy(() => import("./pages/ToolsIndex"));
const DevPerks = lazy(() => import("./pages/DevPerks"));
const DeveloperApis = lazy(() => import("./pages/DeveloperApis"));
const FlexboxPlayground = lazy(() => import("./pages/FlexboxPlayground"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));
const Documentation = lazy(() => import("./pages/Documentation"));
const TermsOfService = lazy(() => import("./pages/TermsOfService"));
const CssFormatter = lazy(() => import("./pages/CssFormatter"));
const HtmlValidator = lazy(() => import("./pages/HtmlValidator"));
const JavascriptMinifier = lazy(() => import("./pages/JavascriptMinifier"));
const GridGenerator = lazy(() => import("./pages/GridGenerator"));
const JsonFormatter = lazy(() => import("./pages/JsonFormatter"));
const CssAnimationGenerator = lazy(() => import("./pages/CssAnimationGenerator"));
const HttpStatusCodes = lazy(() => import("./pages/HttpStatusCodes"));
const MarkdownPreview = lazy(() => import("./pages/MarkdownPreview"));
const MetaTagGenerator = lazy(() => import("./pages/MetaTagGenerator"));
const ScrollbarCustomizer = lazy(() => import("./pages/ScrollbarCustomizer"));
const HtmlToJsxConverter = lazy(() => import("./pages/HtmlToJsxConverter"));
const Base64EncoderDecoder = lazy(() => import("./pages/Base64EncoderDecoder"));
const ButtonGenerator = lazy(() => import("./pages/ButtonGenerator"));
const SvgWaveGenerator = lazy(() => import("./pages/SvgWaveGenerator"));
const CssGradientGenerator = lazy(() => import("./pages/CssGradientGenerator"));
const BoxShadowGenerator = lazy(() => import("./pages/BoxShadowGenerator"));
const TextShadowGenerator = lazy(() => import("./pages/TextShadowGenerator"));
const BorderRadiusGenerator = lazy(() => import("./pages/BorderRadiusGenerator"));
const UuidGenerator = lazy(() => import("./pages/UuidGenerator"));
const TextCaseConverter = lazy(() => import("./pages/TextCaseConverter"));
const LoremIpsumGenerator = lazy(() => import("./pages/LoremIpsumGenerator"));
const SeoAnalyzer = lazy(() => import("./pages/SeoAnalyzer"));
const CssFloatHelper = lazy(() => import("./pages/CssFloatHelper"));
const CssPositioningTool = lazy(() => import("./pages/CssPositioningTool"));
const ApiRequestTester = lazy(() => import("./pages/ApiRequestTester"));
const ImageCompressor = lazy(() => import("./pages/ImageCompressor"));

const RoutedSeo = () => {
  useRouteSeo();
  return null;
};

const App = () => (
    <ThemeProvider defaultTheme="light" storageKey="onestopdev-theme">
        <Toaster />
        <BrowserRouter>
          <AuthProvider>
            <RoutedSeo />
            <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-sm text-muted-foreground">Loading…</div>}>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/tools" element={<ToolsIndex />} />
              <Route path="/tools/regex-tester" element={<RegexTester />} />
              <Route path="/tools/color-palette" element={<ColorPaletteTool />} />
              <Route path="/tools/flexbox-playground" element={<FlexboxPlayground />} />
              <Route path="/tools/css-formatter" element={<CssFormatter />} />
              <Route path="/tools/html-validator" element={<HtmlValidator />} />
              <Route path="/tools/javascript-minifier" element={<JavascriptMinifier />} />
              <Route path="/tools/grid-generator" element={<GridGenerator />} />
              <Route path="/tools/json-formatter" element={<JsonFormatter />} />
              <Route path="/tools/css-animation-generator" element={<CssAnimationGenerator />} />
              <Route path="/tools/http-status-codes" element={<HttpStatusCodes />} />
              <Route path="/tools/markdown-preview" element={<MarkdownPreview />} />
              <Route path="/tools/meta-tag-generator" element={<MetaTagGenerator />} />
              <Route path="/tools/scrollbar-customizer" element={<ScrollbarCustomizer />} />
              <Route path="/tools/html-to-jsx" element={<HtmlToJsxConverter />} />
              <Route path="/tools/base64-encoder-decoder" element={<Base64EncoderDecoder />} />
              <Route path="/tools/button-generator" element={<ButtonGenerator />} />
              <Route path="/tools/svg-wave-generator" element={<SvgWaveGenerator />} />
              <Route path="/tools/css-gradient-generator" element={<CssGradientGenerator />} />
              <Route path="/tools/box-shadow-generator" element={<BoxShadowGenerator />} />
              <Route path="/tools/text-shadow-generator" element={<TextShadowGenerator />} />
              <Route path="/tools/border-radius-generator" element={<BorderRadiusGenerator />} />
              <Route path="/tools/uuid-generator" element={<UuidGenerator />} />
              <Route path="/tools/text-case-converter" element={<TextCaseConverter />} />
              <Route path="/tools/lorem-ipsum-generator" element={<LoremIpsumGenerator />} />
              <Route path="/tools/seo-analyzer" element={<SeoAnalyzer />} />
              <Route path="/tools/css-float-helper" element={<CssFloatHelper />} />
              <Route path="/tools/css-positioning-tool" element={<CssPositioningTool />} />
              <Route path="/tools/api-request-tester" element={<ApiRequestTester />} />
              <Route path="/tools/image-compressor" element={<ImageCompressor />} />
              <Route path="/tools/developer-tools" element={<DeveloperTools />} />
              <Route path="/tools/jwt-decoder" element={<JwtDecoder />} />
              <Route path="/tools/cron-explainer" element={<CronExplainer />} />
              <Route path="/tools/unix-timestamp-converter" element={<UnixTimestampConverter />} />
              <Route path="/tools/hash-generator" element={<HashGenerator />} />
              <Route path="/tools/password-generator" element={<PasswordGenerator />} />
              <Route path="/tools/url-encoder-decoder" element={<UrlEncoderDecoder />} />
              <Route path="/tools/number-base-converter" element={<NumberBaseConverter />} />
              <Route path="/tools/chmod-calculator" element={<ChmodCalculator />} />
              <Route path="/tools/text-diff" element={<TextDiffTool />} />
              <Route path="/tools/markdown-table-formatter" element={<MarkdownTableFormatter />} />
          <Route path="/tools/invisible-char-inspector" element={<InvisibleCharInspector />} />
          <Route path="/tools/url-parser" element={<UrlParser />} />
          <Route path="/tools/css-unit-converter" element={<CssUnitConverter />} />
          <Route path="/tools/json-schema-infer" element={<JsonSchemaInfer />} />
          <Route path="/tools/xml-formatter" element={<XmlFormatter />} />
          <Route path="/tools/text-statistics" element={<TextStatistics />} />
          <Route path="/tools/html-entity-encoder" element={<HtmlEntitiesTool />} />
          <Route path="/tools/slug-generator" element={<SlugGenerator />} />
          <Route path="/tools/specificity-calculator" element={<SpecificityCalculator />} />
          <Route path="/tools/nth-child-tester" element={<NthChildTester />} />
          <Route path="/tools/string-escape-unescape" element={<StringEscapeTool />} />
          <Route path="/tools/semver-range-tester" element={<SemverTester />} />
          <Route path="/tools/utf8-inspector" element={<Utf8Inspector />} />
          <Route path="/tools/css-clamp-generator" element={<CssClampGenerator />} />
          <Route path="/tools/color-blindness-simulator" element={<ColorBlindSimulator />} />
          <Route path="/tools/yaml-json-converter" element={<YamlJsonConverter />} />
          <Route path="/tools/cubic-bezier-visualizer" element={<CubicBezierTool />} />
          <Route path="/tools/html-markdown-converter" element={<HtmlMarkdownConverter />} />
          <Route path="/tools/conventional-commit-validator" element={<ConventionalCommitValidator />} />
          <Route path="/tools/json-schema-validator" element={<JsonSchemaValidator />} />
          <Route path="/tools/file-checksum-verifier" element={<FileChecksumVerifier />} />
          <Route path="/tools/sql-formatter" element={<SqlFormatter />} />
          <Route path="/tools/unicode-normalization-inspector" element={<UnicodeNormalizationInspector />} />
          <Route path="/tools/jsonpath-tester" element={<JsonPathTester />} />
          <Route path="/tools/ip-subnet-calculator" element={<IpSubnetCalculator />} />
          <Route path="/tools/dotenv-parser" element={<DotenvParser />} />
          <Route path="/tools/punycode-converter" element={<PunycodeConverter />} />
          <Route path="/tools/toml-json-converter" element={<TomlJsonConverter />} />
          <Route path="/tools/ipv6-canonical-tool" element={<Ipv6Tool />} />
          <Route path="/tools/robots-txt-tester" element={<RobotsTxtTester />} />
          <Route path="/tools/mime-type-lookup" element={<MimeTypeLookup />} />
          <Route path="/tools/markdown-slugger" element={<MarkdownSlugger />} />
          <Route path="/tools/cron-next-runs" element={<CronNextRuns />} />
          <Route path="/tools/user-agent-parser" element={<UserAgentParser />} />
          <Route path="/tools/hmac-generator" element={<HmacGenerator />} />
          <Route path="/tools/timezone-converter" element={<TimezoneConverter />} />
          <Route path="/tools/markdown-toc-generator" element={<MarkdownTocGenerator />} />
          <Route path="/tools/line-tools" element={<LineTools />} />
          <Route path="/tools/jsonc-to-json" element={<JsoncConverter />} />
          <Route path="/tools/svg-placeholder-generator" element={<SvgPlaceholder />} />
              <Route path="/tools/color-converter" element={<ColorConverter />} />
              <Route path="/tools/json-csv-converter" element={<JsonCsvConverter />} />
              <Route path="/tools/contrast-checker" element={<ContrastChecker />} />
              <Route path="/web-tools" element={<Navigate to="/tools" replace />} />
              <Route path="/api-hub" element={<ApiHub />} />
              <Route path="/ai-hub" element={<AiHub />} />
              <Route path="/dev-perks" element={<DevPerks />} />
              <Route path="/developer-apis" element={<DeveloperApis />} />
              <Route path="/privacy-policy" element={<PrivacyPolicy />} />
              <Route path="/documentation" element={<Documentation />} />
              <Route path="/terms-of-service" element={<TermsOfService />} />
              <Route path="/login" element={<Login />} />
              <Route 
                path="/profile" 
                element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/api-vault" 
                element={
                  <ProtectedRoute>
                    <ApiVault />
                  </ProtectedRoute>
                } 
              />
              
              <Route path="*" element={<NotFound />} />
            </Routes>
            </Suspense>
          </AuthProvider>
        </BrowserRouter>
    </ThemeProvider>
);

export default App;
