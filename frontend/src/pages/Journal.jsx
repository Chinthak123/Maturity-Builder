import { useState } from "react";
import { useTranslation } from "react-i18next";
import PageShell from "../components/PageShell";
import LeafButton from "../components/LeafButton";
import { clearAllNotes, deleteNote, loadNotes, saveNote } from "../journalStorage";

export default function Journal() {
  const { t } = useTranslation();
  const [notes, setNotes] = useState(() => loadNotes());
  const [draft, setDraft] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);

  function handleSave(e) {
    e.preventDefault();
    if (!draft.trim()) return;
    setNotes(saveNote(draft));
    setDraft("");
  }

  function handleDeleteOne(id) {
    setNotes(deleteNote(id));
  }

  function handleDeleteAll() {
    setNotes(clearAllNotes());
    setConfirmClear(false);
  }

  return (
    <PageShell title={t("journal.title")}>
      <p className="text-sm text-ink/80">{t("journal.privacy")}</p>

      <div className="lg:grid lg:grid-cols-12 lg:gap-8 lg:items-start flex flex-col gap-5">
        <form onSubmit={handleSave} className="lg:col-span-5 skeuo-card rounded-xl p-5 flex flex-col gap-3">
          <textarea
            rows={5}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={t("journal.placeholder")}
            maxLength={2000}
            className="skeuo-inset w-full rounded-xl p-4 text-ink placeholder:text-ink/55"
          />
          <LeafButton
            type="submit"
            className="self-start"
          >
            {t("common.save")}
          </LeafButton>
        </form>

        <div className="lg:col-span-7 flex flex-col gap-3">
          {notes.length === 0 ? (
            <p className="skeuo-card text-sm text-ink/75 rounded-xl p-4">{t("journal.empty")}</p>
          ) : (
            <>
              {notes.map((n) => (
                <article
                  key={n.id}
                  className="skeuo-card skeuo-card-hover rounded-xl p-4 flex flex-col gap-2"
                >
                  <p className="whitespace-pre-wrap">{n.text}</p>
                  <div className="flex items-center justify-between gap-2 text-xs text-ink/70">
                    <span>{new Date(n.createdAt).toLocaleString()}</span>
                    <button
                      type="button"
                      onClick={() => handleDeleteOne(n.id)}
                      className="skeuo-btn-cream min-h-[44px] px-3 rounded-xl text-care font-medium"
                    >
                      {t("journal.deleteOne")}
                    </button>
                  </div>
                </article>
              ))}

              {!confirmClear ? (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="skeuo-btn-cream min-h-[48px] px-4 rounded-xl text-care font-medium self-start"
                >
                  {t("journal.deleteAll")}
                </button>
              ) : (
                <div className="skeuo-card rounded-xl p-4 border-care/40 flex flex-col gap-3">
                  <p className="text-sm font-medium text-care">{t("journal.confirmDeleteAll")}</p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleDeleteAll}
                      className="min-h-[48px] px-4 rounded-xl bg-care text-white font-medium"
                    >
                      {t("journal.deleteAll")}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClear(false)}
                      className="skeuo-btn-cream min-h-[48px] px-4 rounded-xl text-ink font-medium"
                    >
                      {t("common.cancel")}
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </PageShell>
  );
}
