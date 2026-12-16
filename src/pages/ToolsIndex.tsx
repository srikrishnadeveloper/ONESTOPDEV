import MainLayout from "@/layouts/MainLayout";
import ToolsGrid from "@/components/ToolsGrid";

const ToolsIndex = () => {
  return (
    <MainLayout>
      <ToolsGrid
        title="All tools"
        subtitle="Every tool on One Stop Dev — free, fast, and no sign-up required"
      />
    </MainLayout>
  );
};

export default ToolsIndex;
