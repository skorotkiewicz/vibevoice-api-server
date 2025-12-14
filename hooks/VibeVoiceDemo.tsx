import type React from "react";
import { useEffect, useState } from "react";
import { useVibeVoice } from "./useVibeVoice";

const API_BASE = "http://localhost:8888/api";

interface ConfigResponse {
	voices: string[];
	default_voice: string;
	sample_rate: number;
	model: string;
	device: string;
}

/**
 * Example component demonstrating useVibeVoice hook usage with voice selection
 */
export function VibeVoiceDemo() {
	const [text, setText] = useState(
		"Hello! Welcome to VibeVoice text-to-speech.",
	);
	const [voices, setVoices] = useState<string[]>([]);
	const [selectedVoice, setSelectedVoice] = useState<string>("en-Emma_woman");
	const [isLoadingVoices, setIsLoadingVoices] = useState(true);

	const { read, stop, isReading, isConnecting, error, progress } = useVibeVoice(
		{ api: API_BASE },
		{ model: "microsoft/VibeVoice-Realtime-0.5B" },
		{ speaker_name: selectedVoice },
		{ device: "cuda" },
	);

	// Fetch available voices on mount
	useEffect(() => {
		const fetchVoices = async () => {
			try {
				const response = await fetch(`${API_BASE}/config`);
				if (response.ok) {
					const config: ConfigResponse = await response.json();
					setVoices(config.voices);
					if (config.default_voice) {
						setSelectedVoice(config.default_voice);
					}
				}
			} catch (err) {
				console.error("Failed to fetch voices:", err);
			} finally {
				setIsLoadingVoices(false);
			}
		};

		fetchVoices();
	}, []);

	const handleRead = async () => {
		try {
			await read(text, {
				cfg_scale: 1.5,
				inference_steps: 5,
			});
		} catch (err) {
			console.error("Failed to read:", err);
		}
	};

	// Group voices by language
	const groupedVoices = voices.reduce<Record<string, string[]>>(
		(acc, voice) => {
			const [lang] = voice.split("-");
			if (!acc[lang]) {
				acc[lang] = [];
			}
			acc[lang].push(voice);
			return acc;
		},
		{},
	);

	const languageNames: Record<string, string> = {
		en: "🇬🇧 English",
		de: "🇩🇪 German",
		fr: "🇫🇷 French",
		it: "🇮🇹 Italian",
		sp: "🇪🇸 Spanish",
		pt: "🇵🇹 Portuguese",
		nl: "🇳🇱 Dutch",
		pl: "🇵🇱 Polish",
		jp: "🇯🇵 Japanese",
		kr: "🇰🇷 Korean",
		in: "🇮🇳 Indian English",
	};

	return (
		<div style={styles.container}>
			<h2 style={styles.title}>🎙️ VibeVoice TTS Demo</h2>

			{/* Voice Selector */}
			<div style={styles.voiceSelector}>
				<label style={styles.label}>Voice</label>
				<select
					style={styles.select}
					value={selectedVoice}
					onChange={(e) => setSelectedVoice(e.target.value)}
					disabled={isReading || isConnecting || isLoadingVoices}
				>
					{isLoadingVoices ? (
						<option>Loading voices...</option>
					) : (
						Object.entries(groupedVoices).map(([lang, langVoices]) => (
							<optgroup
								key={lang}
								label={languageNames[lang] || lang.toUpperCase()}
							>
								{langVoices.map((voice) => (
									<option key={voice} value={voice}>
										{voice.replace(/_/g, " ").replace(/-/g, " - ")}
									</option>
								))}
							</optgroup>
						))
					)}
				</select>
			</div>

			<textarea
				style={styles.textarea}
				value={text}
				onChange={(e) => setText(e.target.value)}
				placeholder="Enter text to synthesize..."
				rows={4}
			/>

			<div style={styles.controls}>
				<button
					type="button"
					style={{
						...styles.button,
						...(isReading || isConnecting
							? styles.buttonDisabled
							: styles.buttonPrimary),
					}}
					onClick={handleRead}
					disabled={isReading || isConnecting}
				>
					{isConnecting ? "Connecting..." : isReading ? "Reading..." : "▶ Read"}
				</button>

				<button
					type="button"
					style={{
						...styles.button,
						...(isReading ? styles.buttonDanger : styles.buttonDisabled),
					}}
					onClick={stop}
					disabled={!isReading}
				>
					⏹ Stop
				</button>
			</div>

			{isReading && (
				<div style={styles.progress}>
					<div style={styles.progressBar}>
						<div
							style={{
								...styles.progressFill,
								width: `${Math.min(100, progress * 10)}%`,
							}}
						/>
					</div>
					<span style={styles.progressText}>
						{progress.toFixed(2)}s generated
					</span>
				</div>
			)}

			{error && <div style={styles.error}>⚠️ {error}</div>}
		</div>
	);
}

const styles: Record<string, React.CSSProperties> = {
	container: {
		maxWidth: 600,
		margin: "2rem auto",
		padding: "1.5rem",
		fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
		backgroundColor: "#1a1a2e",
		borderRadius: 16,
		boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3)",
	},
	title: {
		margin: 0,
		marginBottom: "1.5rem",
		color: "#ffffff",
		textAlign: "center",
		fontSize: "1.5rem",
		fontWeight: 600,
	},
	voiceSelector: {
		marginBottom: "1rem",
	},
	label: {
		display: "block",
		marginBottom: "0.5rem",
		color: "#9ca3af",
		fontSize: "0.875rem",
		fontWeight: 500,
	},
	select: {
		width: "100%",
		padding: "0.75rem 1rem",
		fontSize: "1rem",
		fontFamily: "inherit",
		backgroundColor: "#16213e",
		border: "1px solid #0f3460",
		borderRadius: 8,
		color: "#e4e4e7",
		cursor: "pointer",
		appearance: "none",
		backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='%239ca3af' viewBox='0 0 16 16'%3E%3Cpath d='M8 11L3 6h10l-5 5z'/%3E%3C/svg%3E")`,
		backgroundRepeat: "no-repeat",
		backgroundPosition: "right 1rem center",
	},
	textarea: {
		width: "100%",
		padding: "1rem",
		fontSize: "1rem",
		fontFamily: "inherit",
		backgroundColor: "#16213e",
		border: "1px solid #0f3460",
		borderRadius: 8,
		color: "#e4e4e7",
		resize: "vertical",
		boxSizing: "border-box",
	},
	controls: {
		display: "flex",
		gap: "1rem",
		marginTop: "1rem",
	},
	button: {
		flex: 1,
		padding: "0.75rem 1.5rem",
		fontSize: "1rem",
		fontWeight: 500,
		border: "none",
		borderRadius: 8,
		cursor: "pointer",
		transition: "all 0.2s ease",
	},
	buttonPrimary: {
		backgroundColor: "#6366f1",
		color: "#ffffff",
	},
	buttonDanger: {
		backgroundColor: "#ef4444",
		color: "#ffffff",
	},
	buttonDisabled: {
		backgroundColor: "#374151",
		color: "#9ca3af",
		cursor: "not-allowed",
	},
	progress: {
		marginTop: "1rem",
	},
	progressBar: {
		height: 6,
		backgroundColor: "#374151",
		borderRadius: 3,
		overflow: "hidden",
	},
	progressFill: {
		height: "100%",
		backgroundColor: "#6366f1",
		borderRadius: 3,
		transition: "width 0.2s ease",
	},
	progressText: {
		display: "block",
		marginTop: "0.5rem",
		fontSize: "0.875rem",
		color: "#9ca3af",
		textAlign: "center",
	},
	error: {
		marginTop: "1rem",
		padding: "0.75rem 1rem",
		backgroundColor: "rgba(239, 68, 68, 0.1)",
		border: "1px solid #ef4444",
		borderRadius: 8,
		color: "#fca5a5",
		fontSize: "0.875rem",
	},
};

export default VibeVoiceDemo;
