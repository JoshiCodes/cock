import { uid } from '../utils/id.js';

export interface ConfirmOptions {
	description?: string;
	/** Name the action, e.g. `Delete project`. Defaults to `Confirm`. */
	confirmLabel?: string;
	cancelLabel?: string;
	/** `danger` paints the confirm button red, for things that cannot be undone. */
	variant?: 'default' | 'danger';
}

export interface ConfirmRequest extends ConfirmOptions {
	id: string;
	title: string;
}

class ConfirmState {
	/** Open questions, oldest first. The dialog shows them one at a time. */
	items = $state<ConfirmRequest[]>([]);
	#answers = new Map<string, (answer: boolean) => void>();
	#dialogs = 0;

	ask(title: string, options: ConfirmOptions = {}): Promise<boolean> {
		// Without a dialog nobody could ever answer, and the caller would wait forever.
		if (this.#dialogs === 0) {
			return Promise.reject(
				new Error('confirm() needs a mounted <ConfirmDialog />. Put one in your root layout.')
			);
		}

		const id = uid('confirm');
		return new Promise((resolve) => {
			this.#answers.set(id, resolve);
			this.items = [...this.items, { ...options, id, title }];
		});
	}

	settle(id: string, answer: boolean) {
		this.#answers.get(id)?.(answer);
		this.#answers.delete(id);
		this.items = this.items.filter((item) => item.id !== id);
	}

	/** Called by `ConfirmDialog`. Unmounting the last one answers no to what is left. */
	attach(): () => void {
		this.#dialogs += 1;
		return () => {
			this.#dialogs -= 1;
			if (this.#dialogs > 0) return;
			for (const answer of this.#answers.values()) answer(false);
			this.#answers.clear();
			this.items = [];
		};
	}
}

export const confirms = new ConfirmState();

/** `if (await confirm('Delete this project?', { variant: 'danger' })) …` */
export const confirm = (title: string, options?: ConfirmOptions): Promise<boolean> =>
	confirms.ask(title, options);
