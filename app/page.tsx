"use client";

import { useRef, useState } from "react";
import { toPng } from "html-to-image";

type PosterResponse = {
  headline: string;
  subheadline: string;
  points: string[];
  cta: string;
  imageUrl: string;
  imagePrompt: string;
};

const defaultPoster: PosterResponse = {
  headline: "Create Stunning Posters",
  subheadline: "Generate English poster copy and AI visuals from one simple prompt.",
  points: ["Bilingual user input", "English output copy", "AI visual generated"],
  cta: "Generate Now",
  imageUrl: "",
  imagePrompt: "",
};

export default function HomePage() {
  const [topic, setTopic] = useState("Generate posters for a spring fashion promotion");
  const [audience, setAudience] = useState("Young adults in urban areas");
  const [tone, setTone] = useState("Bold and modern");
  const [keyMessage, setKeyMessage] = useState(
    "Limited-time discounts, new arrivals, youthful and fashionable style"
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [poster, setPoster] = useState<PosterResponse>(defaultPoster);

  const posterRef = useRef<HTMLDivElement | null>(null);

  const generatePoster = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/generate-poster", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          topic,
          audience,
          tone,
          keyMessage,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Something went wrong.");
      }

      setPoster(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const downloadCompositePoster = async () => {
    if (!posterRef.current) return;

    try {
      const dataUrl = await toPng(posterRef.current, {
        cacheBust: true,
        pixelRatio: 2,
      });

      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = "generated-poster-with-text.png";
      link.click();
    } catch (err) {
      console.error("Failed to download poster:", err);
      setError("Failed to download poster image.");
    }
  };

  return (
    <main className="container">
      <h1 className="title">AI Poster Generator</h1>
      <p className="subtitle">
        Enter Chinese or English ideas. The app returns English poster copy and an AI poster image.
      </p>

      <div className="grid">
        <section className="card settings-panel">
          <h2 className="section-title">Poster Settings</h2>

          <label className="label">Poster Topic</label>
          <input
            className="input"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Example: A luxury skincare campaign"
          />

          <label className="label">Target Audience</label>
          <input
            className="input"
            value={audience}
            onChange={(e) => setAudience(e.target.value)}
            placeholder="Describe your target audience"
          />

          <label className="label">Tone</label>
          <select
            className="select"
            value={tone}
            onChange={(e) => setTone(e.target.value)}
          >
            <option>Bold and modern</option>
            <option>Elegant and premium</option>
            <option>Friendly and playful</option>
            <option>Minimal and clean</option>
            <option>Luxury and cinematic</option>
          </select>

          <label className="label">Key Message</label>
          <textarea
            className="textarea"
            value={keyMessage}
            onChange={(e) => setKeyMessage(e.target.value)}
            placeholder="You can type in Chinese or English"
          />

          <button className="button" onClick={generatePoster} disabled={loading}>
            {loading ? "Generating..." : "Generate Poster"}
          </button>

          <p className="helper">
            The interface stays in English. Your input can be Chinese or English, but the generated poster copy is forced to English.
          </p>

          {error && <p className="error">{error}</p>}
        </section>

        <div className="stack">
          <div className="preview-grid single-preview-grid">
            <section className="card image-panel poster-composite-panel">
              <h2 className="section-title section-title-gradient">
                <span className="badge-icon"></span>
                <span>Generated Poster</span>
              </h2>

              <div className="poster-block">
                <div className="poster-composite-frame" ref={posterRef}>
                  {poster.imageUrl ? (
                    <>
                      <img
                        className="poster-image"
                        src={poster.imageUrl}
                        alt="AI generated poster visual"
                      />

                      <div className="poster-overlay">
                        <div className="poster-overlay-content">
                          <h2 className="poster-overlay-headline">
                            {poster.headline}
                          </h2>
                          <p className="poster-overlay-subheadline">
                            {poster.subheadline}
                          </p>

                          <ul className="poster-overlay-list">
                            {poster.points.map((point, index) => (
                              <li key={index}>{point}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="image-placeholder">
                      Your AI poster image with overlaid text will appear here after generation.
                    </div>
                  )}
                </div>

                {poster.imageUrl && (
                  <div className="image-actions">
                    <button
                      type="button"
                      className="button secondary-button"
                      onClick={downloadCompositePoster}
                    >
                      Download Poster Image
                    </button>
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
