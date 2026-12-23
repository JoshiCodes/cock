import { uid } from '../utils/id.js';

export type ToastVariant = 'default' | 'success' | 'warning' | 'danger' | 'info' | 'loading';

export interface ToastOptions {
	title?: string;
	description?: string;
	variant?: ToastVariant;
	/** Milliseconds before it dismisses itself. `0` keeps it until dismissed. */
	duration?: number;
	action?: { label: string; onclick: () => void };
}

/** A title, or a title with the usual options. */
export type ToastMessage = string | (ToastOptions & { title: string });

export interface ToastPromiseMessages<T> {
	loading: ToastMessage;
	/** A function gets the resolved value. */
	success: ToastMessage | ((value: T) => ToastMessage);
	/** A function gets whatever the promise rejected with. */
	error: ToastMessage | ((reason: unknown) => ToastMessage);
}

const DURATION = 4500;

const spread = (message: ToastMessage): ToastOptions & { title: string } =>
	typeof message === 'string' ? { title: message } : message;

export interface Toast extends ToastOptions {
	id: string;
	title: string;
	variant: ToastVariant;
	duration: number;
}

class ToastState {
	items = $state<Toast[]>([]);
	#timers = new Map<string, ReturnType<typeof setTimeout>>();

	push(title: string, options: ToastOptions = {}): string {
		const id = uid('toast');
		const toast: Toast = {
			// Whatever it is waiting for decides when it goes.
			duration: options.variant === 'loading' ? 0 : DURATION,
			variant: 'default',
			...options,
			id,
			title
		};

		this.items = [...this.items, toast];
		this.#schedule(toast);
		return id;
	}

	/** Change a toast in place and restart its timer. `false` if it is already gone. */
	update(id: string, options: ToastOptions): boolean {
		const current = this.items.find((item) => item.id === id);
		if (!current) return false;

		const variant = options.variant ?? current.variant;
		const finished = current.variant === 'loading' && variant !== 'loading';
		const toast: Toast = {
			...current,
			...options,
			title: options.title ?? current.title,
			variant,
			duration: options.duration ?? (finished ? DURATION : current.duration)
		};

		this.items = this.items.map((item) => (item.id === id ? toast : item));
		this.#schedule(toast);
		return true;
	}

	promise<T>(
		work: Promise<T> | (() => Promise<T>),
		{ loading, success, error }: ToastPromiseMessages<T>
	): Promise<T> {
		const promise = typeof work === 'function' ? work() : work;
		const { title, ...options } = spread(loading);
		const id = this.push(title, { ...options, variant: 'loading' });

		const finish = (variant: ToastVariant, message: ToastMessage) => {
			const result = { variant, ...spread(message) };
			// The loading text and its action do not carry over. If the toast was
			// cleared in the meantime, the outcome still gets one of its own.
			const kept = this.update(id, { description: undefined, action: undefined, ...result });
			if (!kept) this.push(result.title, result);
		};

		promise.then(
			(value) => finish('success', typeof success === 'function' ? success(value) : success),
			(reason) => finish('danger', typeof error === 'function' ? error(reason) : error)
		);
		return promise;
	}

	#schedule({ id, duration }: Toast) {
		clearTimeout(this.#timers.get(id));
		this.#timers.delete(id);
		if (duration > 0 && typeof window !== 'undefined') {
			this.#timers.set(
				id,
				setTimeout(() => this.dismiss(id), duration)
			);
		}
	}

	dismiss(id: string) {
		const timer = this.#timers.get(id);
		if (timer) {
			clearTimeout(timer);
			this.#timers.delete(id);
		}
		this.items = this.items.filter((item) => item.id !== id);
	}

	clear() {
		for (const timer of this.#timers.values()) clearTimeout(timer);
		this.#timers.clear();
		this.items = [];
	}
}

const state = new ToastState();

/** `toast('Saved')`, `toast.success('Deployed', { description: '…' })` */
export const toast = Object.assign(
	(title: string, options?: ToastOptions) => state.push(title, options),
	{
		success: (title: string, options?: ToastOptions) =>
			state.push(title, { ...options, variant: 'success' }),
		warning: (title: string, options?: ToastOptions) =>
			state.push(title, { ...options, variant: 'warning' }),
		error: (title: string, options?: ToastOptions) =>
			state.push(title, { ...options, variant: 'danger' }),
		info: (title: string, options?: ToastOptions) =>
			state.push(title, { ...options, variant: 'info' }),
		/** Stays, with a spinner, until you `update` or `dismiss` it. */
		loading: (title: string, options?: ToastOptions) =>
			state.push(title, { ...options, variant: 'loading' }),
		update: (id: string, options: ToastOptions) => state.update(id, options),
		/** One toast from start to finish. Returns the promise, so you can still await it. */
		promise: <T>(work: Promise<T> | (() => Promise<T>), messages: ToastPromiseMessages<T>) =>
			state.promise(work, messages),
		dismiss: (id: string) => state.dismiss(id),
		clear: () => state.clear()
	}
);

export const toasts = state;
