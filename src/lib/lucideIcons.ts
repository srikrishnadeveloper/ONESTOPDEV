import {
  AlignLeft, Bitcoin, Bot, Box, Braces, Binary, Brain, Brush, Building, Clock, Cloud, CloudSun,
  Code, Code2, Cpu, CreditCard, Database, File, FileCode, FileDiff, FileText, Film, FilterX,
  GitPullRequest, Github, Globe, GraduationCap, Grid, Image, ImageIcon, Key, KeyRound, KeySquare, Languages,
  Layers, Layout, Link, Lock, Mail, Map, MapPin, MessageCircle, MessageSquare, Monitor, Move, Music,
  Link2, ListOrdered, ListTree, Newspaper, Palette, Ruler, ScanSearch, Search, Server, Shield, Square, SquareCode, Terminal, TimerReset, Type,
  Waves, Zap,
} from "lucide-react";

// Static icon registry for data-driven cards. This avoids namespace imports of
// the full lucide-react module while preserving the existing string-key API.
export const lucideIconMap = {
  AlignLeft, Bitcoin, Bot, Box, Braces, Binary, Brain, Brush, Building, Clock, Cloud, CloudSun,
  Code, Code2, Cpu, CreditCard, Database, File, FileCode, FileDiff, FileText, Film, FilterX,
  GitPullRequest, Github, Globe, GraduationCap, Grid, Image, ImageIcon, Key, KeyRound, KeySquare, Languages,
  Layers, Layout, Link, Lock, Mail, Map, MapPin, MessageCircle, MessageSquare, Monitor, Move, Music,
  Link2, ListOrdered, ListTree, Newspaper, Palette, Ruler, ScanSearch, Search, Server, Shield, Square, SquareCode, Terminal, TimerReset, Type,
  Waves, Zap,
} as const;

export type LucideIconName = keyof typeof lucideIconMap;
