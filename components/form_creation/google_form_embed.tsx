"use client";

type GoogleFormEmbedProps = {
  embedUrl: string;
  title: string;
};

export function GoogleFormEmbed({ embedUrl, title }: GoogleFormEmbedProps) {
  return (
    <iframe
      src={embedUrl}
      title={title}
      className="h-full min-h-[480px] w-full border-0"
      loading="lazy"
      allow="camera; microphone"
    />
  );
}
