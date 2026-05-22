interface ChangesBarProps {
	hasChanges: boolean;
	isSaving?: boolean;
	onSave: () => void;
	onCancel: () => void;
}

export default function ChangesBar({
	hasChanges,
	isSaving = false,
	onSave,
	onCancel,
}: ChangesBarProps) {
	if (!hasChanges) return null;

	return (
		<div className="fixed bottom-4 left-1/2 z-[90] -translate-x-1/2">
			<div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white/90 px-3 py-3 shadow-lg backdrop-blur-md sm:px-4">
				<div className="flex shrink-0 items-center gap-2">
					<button
						onClick={onCancel}
						className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
					>
						Batal
					</button>
					<button
						onClick={onSave}
						disabled={isSaving}
						className="rounded-lg px-4 py-2 text-sm font-semibold text-white transition-colors disabled:cursor-not-allowed disabled:opacity-60"
						style={{ backgroundColor: "var(--color-primary)" }}
					>
						{isSaving ? "Menyimpan..." : "Simpan Perubahan"}
					</button>
				</div>
			</div>
		</div>
	);
}
