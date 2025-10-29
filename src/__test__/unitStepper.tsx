import React, { useEffect, useRef, useState } from "react";

const cx = (...xs: (string | false | null | undefined)[]) => xs.filter(Boolean).join(" ");

type Unit = "%" | "px";

export default function UnitValueStepper() {
	const [unit, setUnit] = useState<Unit>("%");
	const [value, setValue] = useState<number>(1);
	const [raw, setRaw] = useState<string>("1.0");
	const committedBeforeEdit = useRef<number>(1);
	const atMin = value <= 0;
	const atMaxPercent = unit === "%" && value >= 100;
	const step = 1;

	useEffect(() => setRaw(formatNumber(value)), [value]);

	function formatNumber(n: number) {
		return Number.isInteger(n) ? String(n) : n.toFixed(1);
	}

	function sanitizeToNumber(input: string): number {
		if (!input) return NaN;
		const s = input.replace(/,/g, ".");

		let started = false;
		let sawDot = false;
		let negative = false;
		let out = "";

		for (let i = 0; i < s.length; i++) {
			const c = s[i];

			if (!started) {
				if (c === "-") {
					negative = true;
					started = true;
					continue;
				}
				if (c >= "0" && c <= "9") {
					started = true;
					out += c;
					continue;
				}
				if (c === ".") {
					started = true;
					if (!sawDot) {
						sawDot = true;
						out = out || "0";
						out += ".";
					}
					continue;
				}
				continue;
			} else {
				if (c >= "0" && c <= "9") {
					out += c;
					continue;
				}
				if (c === "." && !sawDot) {
					sawDot = true;
					out += ".";
					continue;
				}
				break;
			}
		}

		if (out === "" || out === ".") return NaN;

		let num = Number(out);
		if (Number.isNaN(num)) return NaN;
		if (negative) num = -num;
		return num;
	}

	function beginEdit() {
		committedBeforeEdit.current = value;
	}

	function commitFromRaw() {
		const parsed = sanitizeToNumber(raw);
		if (Number.isNaN(parsed)) {
			setRaw(formatNumber(committedBeforeEdit.current));
			setValue(committedBeforeEdit.current);
			return;
		}
		let next = parsed;
		if (next < 0) next = 0;
		if (unit === "%" && next > 100) {
			setRaw(formatNumber(committedBeforeEdit.current));
			setValue(committedBeforeEdit.current);
			return;
		}
		setValue(next);
		setRaw(formatNumber(next));
	}

	function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
		if (e.key === "Enter") return void commitFromRaw();
		if (e.key === "ArrowUp") {
			e.preventDefault();
			onIncrement();
		}
		if (e.key === "ArrowDown") {
			e.preventDefault();
			onDecrement();
		}
	}

	function onIncrement() {
		if (unit === "%" && atMaxPercent) return;
		const n = Number((value + step).toFixed(3));
		if (unit === "%" && n > 100) return;
		setValue(n);
	}
	function onDecrement() {
		if (atMin) return;
		const n = Number((value - step).toFixed(3));
		setValue(Math.max(0, n));
	}
	function switchUnit(u: Unit) {
		if (u === unit) return;

		const parsed = sanitizeToNumber(raw);
		let next = Number.isNaN(parsed) ? value : parsed;

		if (next < 0) next = 0;

		if (u === "%" && next > 100) next = 100;

		setUnit(u);
		setValue(next);
		setRaw(formatNumber(next));
	}

	return (
		<div className="text-neutral-100">
			<div className="flex items-center justify-between w-[248px] h-[36px] mb-4">
				<div className="text-xs opacity-80">Unit</div>

				<div className="inline-flex w-[140px] h-[36px] rounded-md overflow-hidden bg-[#212121]">
					<button
						className={cx("flex-1 h-full text-sm min-w-0", "flex items-center justify-center", unit === "%" ? "bg-[#424242] text-[#F9F9F9]" : "text-neutral-200 hover:bg-[#2a2a2a]")}
						onClick={() => switchUnit("%")}
					>
						%
					</button>

					<button
						className={cx("flex-1 h-full text-sm min-w-0", "flex items-center justify-center", unit === "px" ? "bg-[#424242] text-[#F9F9F9]" : "text-neutral-200 hover:bg-[#2a2a2a]")}
						onClick={() => switchUnit("px")}
					>
						px
					</button>
				</div>
			</div>

			<div className="flex items-center justify-between w-[248px] h-[36px]">
				<div className="text-xs opacity-80">Value</div>

				<div className={cx("relative w-[140px] h-[36px]", "rounded-md border border-neutral-700 bg-[#212121]", "focus-within:ring-2 focus-within:ring-[#3C67FF]")}>
					<div className="pointer-events-none absolute inset-0 rounded-md px-[36px]">
						<div className="w-full h-full rounded-md peer-hover:bg-[#3B3B3B] transition-colors" />
					</div>

					<label htmlFor="unit-value" className="sr-only">
						Unit value
					</label>
					<input
						id="unit-value"
						value={raw}
						onChange={(e) => setRaw(e.target.value)}
						onFocus={beginEdit}
						onBlur={commitFromRaw}
						onKeyDown={onKeyDown}
						inputMode="decimal"
						title="Enter unit value"
						placeholder="Enter value"
						className={cx("peer/input absolute inset-0 w-full h-full", "bg-transparent border-0 outline-none text-center", "px-[36px]", "bg-transparent hover:bg-[#3B3B3B]")}
					/>

					<button
						onClick={onDecrement}
						disabled={atMin}
						title={atMin ? "Value must be greater than 0" : "Decrease"}
						className={cx(
							"absolute left-0 top-0",
							"w-[36px] h-full grid place-items-center",
							"rounded-l-md",
							"bg-transparent hover:bg-[#3B3B3B]",
							"peer/minus",
							"peer-hover/input:bg-[#3B3B3B]",
							"disabled:opacity-50 disabled:cursor-not-allowed"
						)}
					>
						–
					</button>
					{atMin && (
						<div className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-full mb-2 hidden peer-hover/minus:block">
							<div className="relative bg-[#212121] text-white text-sm px-4 py-2 rounded-xl whitespace-nowrap">
								Value must greater than 0
								<div className="absolute left-1/2 -translate-x-1/2 -bottom-1 w-2 h-2 rotate-45 bg-[#212121]" />
							</div>
						</div>
					)}

					<button
						onClick={onIncrement}
						disabled={atMaxPercent}
						title={atMaxPercent ? "Value must be smaller than 100" : "Increase"}
						className={cx(
							"absolute right-0 top-0",
							"w-[36px] h-full grid place-items-center",
							"rounded-r-md",
							"bg-transparent hover:bg-[#3B3B3B]",
							"peer/plus",
							"peer-hover/input:bg-[#3B3B3B]",
							atMaxPercent && "disabled:opacity-50 disabled:cursor-not-allowed"
						)}
					>
						+
					</button>
					{atMaxPercent && (
						<div className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-full mb-2 hidden peer-hover/plus:block">
							<div className="relative bg-[#212121] text-white text-sm px-4 py-2 rounded-xl whitespace-nowrap">
								Value must smaller than 100
								<div className="absolute left-1/2 -translate-x-1/2 -bottom-1 w-2 h-2 rotate-45 bg-[#212121]" />
							</div>
						</div>
					)}
				</div>
			</div>
		</div>
	);
}
