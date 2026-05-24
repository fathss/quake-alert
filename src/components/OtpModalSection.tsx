import type { KeyboardEvent, ClipboardEvent, MutableRefObject } from 'react';

interface OtpModalSectionProps {
	email: string;
	otpArray: string[];
	inputRefs: MutableRefObject<Array<HTMLInputElement | null>>;
	onPaste: (event: ClipboardEvent<HTMLDivElement>) => void;
	onInputChange: (event: React.ChangeEvent<HTMLInputElement>, index: number) => void;
	onKeyDown: (event: KeyboardEvent<HTMLInputElement>, index: number) => void;
	onVerify: () => void;
	onBack: () => void;
	canVerify: boolean;
	canResend: boolean;
	remainingSeconds: number;
	onResend: () => void;
	isResending: boolean;
}

export default function OtpModalSection({
	email,
	otpArray,
	inputRefs,
	onPaste,
	onInputChange,
	onKeyDown,
	onVerify,
	onBack,
	canVerify,
 canResend,
 remainingSeconds,
 onResend,
 isResending,
}: OtpModalSectionProps) {
	return (
		<div className="flex flex-col gap-6 text-center">
			<div>
				<p className="text-sm text-gray-600">Masukkan 6 angka OTP yang dikirim ke</p>
				<b className="text-navy block text-sm mt-0.5">{email}</b>
			</div>

			<div className="flex justify-between gap-2 max-w-sm mx-auto w-full" onPaste={onPaste}>
				{otpArray.map((digit, index) => (
					<input
						key={index}
						type="text"
						inputMode="numeric"
						pattern="[0-9]*"
						maxLength={1}
						ref={(el) => {
							inputRefs.current[index] = el;
						}}
						value={digit}
						onChange={(event) => onInputChange(event, index)}
						onKeyDown={(event) => onKeyDown(event, index)}
						className="w-12 h-14 border-2 rounded-xl text-center text-2xl font-bold bg-gray-50 outline-none border-gray-200 text-navy focus:border-navy focus:bg-white transition-all shadow-sm"
					/>
				))}
			</div>

			<button
				onClick={onVerify}
				disabled={!canVerify}
				className="w-full p-3 bg-[#1C2434] text-white rounded-xl font-semibold hover:bg-navy-light mt-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
			>
				Verifikasi
			</button>

			<div className="text-sm text-gray-600">
				{canResend ? (
					<span>
						Tidak menerima kode?{' '}
						<button onClick={onResend} disabled={isResending} className="underline text-navy">
							{isResending ? 'Mengirim...' : 'Kirim ulang'}
						</button>
					</span>
				) : (
					
					<span>Kirim ulang dalam {remainingSeconds} detik.</span>
				)}
			</div>

			<button
				onClick={onBack}
				className="text-sm text-gray-500 hover:text-navy underline"
			>
				Kembali untuk edit email
			</button>
		</div>
	);
}
