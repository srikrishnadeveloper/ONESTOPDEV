interface ToolPageHeaderProps {
  title: string;
  description: string;
}

const ToolPageHeader = ({ title, description }: ToolPageHeaderProps) => {
  return (
    <section className="border-b bg-muted/20 py-5 sm:py-7">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl">
          <p className="text-sm font-medium text-muted-foreground">Developer tool</p>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-3xl">
            {title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
            {description}
          </p>
        </div>
      </div>
    </section>
  );
};

export default ToolPageHeader;
