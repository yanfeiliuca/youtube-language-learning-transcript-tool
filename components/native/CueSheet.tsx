"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { track } from "../../lib/shipsite-events";
import { flushSync } from "react-dom";
import { ToolFrame, Dropzone, PrimaryAction } from "../Layout";
import { parseCues, type Cue } from "../../lib/cue-parser";
import type { UiStrings } from "../../lib/ui-strings";
export function CueSheet({ t }: { t: UiStrings }) {
  const [file, setFile] = useState<File | null>(null),
    [cues, setCues] = useState<Cue[]>([]),
    [chosen, setChosen] = useState<number[]>([]),
    [done, setDone] = useState<number[]>([]),
    [sheet, setSheet] = useState(false),
    [generated, setGenerated] = useState(false),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [over, setOver] = useState(false),
    [clip, setClip] = useState(""),
    [playing, setPlaying] = useState(-1),
    [clipError, setClipError] = useState(false);
  const pick = useRef<HTMLInputElement>(null),
    clipInput = useRef<HTMLInputElement>(null),
    video = useRef<HTMLVideoElement>(null),
    started = useRef(false),
    job = useRef(0),
    result = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const media = video.current;
    if (!media || !clip || !sheet) return;
    media.src = clip;
    return () => {
      // Cancel pending range reads before the local file URL is released.
      media.pause();
      media.removeAttribute("src");
      media.load();
    };
  }, [sheet, clip]);
  useEffect(
    () => () => {
      if (clip) URL.revokeObjectURL(clip);
    },
    [clip],
  );
  useEffect(() => {
    if (
      result.current &&
      result.current.getBoundingClientRect().top > window.innerHeight - 100
    )
      result.current.scrollIntoView({ block: "start" });
  }, [cues, sheet]);
  function reset(f: File | null) {
    job.current++;
    video.current?.pause();
    setFile(f);
    setBusy(false);
    setError("");
    setCues([]);
    setSheet(false);
    setGenerated(false);
    setChosen([]);
    setDone([]);
    setClipError(false);
    setPlaying(-1);
  }
  async function load() {
    if (!file) {
      pick.current?.click();
      return;
    }
    if (busy) return;
    const n = ++job.current;
    // Report immediately: the observer fallback may not run before the tab closes.
    track("task_start", started.current ? { retry: true } : {});
    started.current = true;
    // Commit the start before even an immediately resolved local read.
    flushSync(() => {
      setBusy(true);
      setError("");
    });
    try {
      const text = await file.text();
      if (n === job.current) setCues(parseCues(text));
    } catch {
      if (n === job.current) setError(t.invalid);
    } finally {
      if (n === job.current) setBusy(false);
    }
  }
  const selected = cues
    .map((c, i) => ({ c, i }))
    .filter(({ i }) => chosen.includes(i));
  function download() {
    const text =
      t.worksheet +
      "\n\n" +
      selected
        .map(
          ({ c, i }) =>
            `${done.includes(i) ? "[x]" : "[ ]"} ${c.start} – ${c.end}\n${c.text}\n${t.prompt}`,
        )
        .join("\n\n");
    const url = URL.createObjectURL(
      new Blob([text], { type: "text/plain;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "practice-worksheet.txt";
    a.click();
    track("export", { format: "txt" });
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }
  async function play(i: number) {
    const v = video.current;
    if (!v) return;
    setClipError(false);
    if (!v.paused && playing === i) {
      v.pause();
      return;
    }
    try {
      if (v.duration <= cues[i].startSeconds) {
        v.pause();
        throw Error();
      }
      v.currentTime = cues[i].startSeconds;
      setPlaying(i);
      await v.play();
    } catch (e) {
      if (v !== video.current || (e instanceof DOMException && e.name === "AbortError")) return;
      setPlaying(-1);
      setClipError(true);
    }
  }
  const toggle = (a: number[], i: number) =>
    a.includes(i) ? a.filter((n) => n !== i) : [...a, i];
  return (
    <div
      data-tool="cue-sheet"
      data-capability="text-transform"
      data-operation="text-transform"
      data-state={error ? "error" : generated ? "success" : busy || cues.length ? "working" : "idle"}
      data-error={error ? "invalid_subtitle" : undefined}
    >
      <ToolFrame
        id="cue-sheet"
        label={t.worksheet}
      >
        {!cues.length ? (
          <>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setOver(true);
              }}
              onDragLeave={() => setOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setOver(false);
                reset(e.dataTransfer.files[0] || null);
              }}
            >
              <Dropzone
                over={over}
                choose={t.choose}
                file={
                  <input
                    ref={pick}
                    data-tool-input="subtitle"
                    type="file"
                    accept=".srt,.vtt"
                    onChange={(e) => reset(e.target.files?.[0] || null)}
                  />
                }
              >
                <svg
                  width="50"
                  height="44"
                  viewBox="0 0 50 44"
                  aria-hidden="true"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <path d="M7 8h36v23H20l-8 6v-6H7z" strokeLinejoin="round" />
                  <path d="M14 16h8m4 0h10M14 23h16" />
                </svg>
                <h2>{file?.name || t.drop}</h2>
                <small>{t.hint}</small>
              </Dropzone>
            </div>
            {error && (
              <p role="alert" data-tool-output>
                {error}
              </p>
            )}
            <PrimaryAction
              data-tool-primary
              aria-disabled={busy}
              aria-busy={busy}
              onClick={load}
            >
              {busy ? t.reading : file ? t.importFile : t.missing}
            </PrimaryAction>
            {busy && <progress aria-label={t.progress} />}
          </>
        ) : (
          <div
            ref={result}
            className="cue-result"
            data-state={sheet ? "worksheet" : "selecting"}
            data-tool-output
          >
            <h2>{sheet ? t.worksheet : t.select}</h2>
            {sheet ? (
              <>
                <div className="cue-list" data-worksheet>
                  {selected.map(({ c, i }) => (
                    <article className="cue-row" key={i}>
                      <time>
                        {c.start} – {c.end}
                      </time>
                      <p>{c.text}</p>
                      <label>
                        <input
                          type="checkbox"
                          checked={done.includes(i)}
                          onChange={() => setDone(toggle(done, i))}
                        />{" "}
                        {t.done}
                      </label>
                      {clip && (
                        <button
                          type="button"
                          className="quiet"
                          aria-pressed={playing === i}
                          onClick={() => play(i)}
                        >
                          {playing === i ? t.pause : t.play}
                        </button>
                      )}
                      <p className="print-note">{t.prompt}</p>
                    </article>
                  ))}
                </div>
                {clip && (
                  <video
                    ref={video}
                    playsInline
                    preload="metadata"
                    onPause={(event) => { if (event.currentTarget.paused) setPlaying(-1); }}
                    onEnded={() => setPlaying(-1)}
                    onTimeUpdate={() => {
                      const v = video.current;
                      if (
                        v &&
                        playing >= 0 &&
                        v.currentTime >= cues[playing].endSeconds
                      )
                        v.pause();
                    }}
                  />
                )}
                {clipError && <p role="alert">{t.clipError}</p>}
                <div className="sheet-actions">
                  <PrimaryAction data-shipsite-export="txt" onClick={download}>
                    {t.exportSheet}
                  </PrimaryAction>
                  <button
                    className="ss-secondary"
                    data-shipsite-export="print"
                    onClick={() => {
                      track("export", { format: "print" });
                      window.print();
                    }}
                  >
                    {t.print}
                  </button>
                  <button
                    className="quiet"
                    onClick={() => {
                      video.current?.pause();
                      setPlaying(-1);
                      setClipError(false);
                      setSheet(false);
                    }}
                  >
                    {t.edit}
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="cue-list">
                  {cues.map((c, i) => (
                    <label key={i} className="cue-choice">
                      <input
                        type="checkbox"
                        data-cue
                        checked={chosen.includes(i)}
                        onChange={() => setChosen(toggle(chosen, i))}
                      />
                      <span>
                        <time>
                          {c.start} – {c.end}
                        </time>
                        <span>{c.text}</span>
                      </span>
                    </label>
                  ))}
                </div>
                <PrimaryAction
                  aria-disabled={!chosen.length}
                  onClick={() => {
                    if (!chosen.length) return result.current?.querySelector("input")?.focus();
                    setSheet(true);
                    // Editing the same worksheet is not another import.
                    if (!generated) track("task_complete");
                    setGenerated(true);
                  }}
                >
                  {chosen.length ? t.practise : t.selectFirst}
                </PrimaryAction>
              </>
            )}
            <button
              className="quiet"
              onClick={() => {
                reset(null);
                if (clipInput.current) clipInput.current.value = "";
                setClip("");
              }}
            >
              {t.another}
            </button>
          </div>
        )}
        <details className="ss-tool-more">
          <summary>{t.more}</summary>
          <label className="clip-field">
            {t.clip}
            <input
              type="file"
              ref={clipInput}
              data-tool-input="clip"
              accept="audio/*,video/*"
              onChange={(e) => {
                const f = e.target.files?.[0];
                setClip(f ? URL.createObjectURL(f) : "");
                setClipError(false);
                setPlaying(-1);
              }}
            />
          </label>
        </details>
      </ToolFrame>
    </div>
  );
}
