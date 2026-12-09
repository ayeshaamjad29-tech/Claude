import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { isStepId, steps } from "@/builder/steps";
import { StepForm } from "@/builder/ui/StepForm";

export async function generateMetadata({
  params,
}: PageProps<"/build/[key]/[step]">): Promise<Metadata> {
  const { step } = await params;
  const title = steps.find((item) => item.id === step)?.title;
  return title ? { title: `${title} · Builder` } : {};
}

export default function StepPage({ params }: PageProps<"/build/[key]/[step]">) {
  return (
    <Suspense>
      <Step params={params} />
    </Suspense>
  );
}

async function Step({ params }: { params: Promise<{ step: string }> }) {
  const { step } = await params;
  if (!isStepId(step)) notFound();
  return <StepForm step={step} />;
}
