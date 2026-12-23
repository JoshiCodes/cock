import { mount, type Component } from 'svelte';
import './harness.css';

/** `/?case=menu-in-modal` mounts `cases/menu-in-modal.svelte`. */
const cases = import.meta.glob<Component>('./cases/*.svelte', { eager: true, import: 'default' });

const name = new URLSearchParams(location.search).get('case');
const component = cases[`./cases/${name}.svelte`];
if (!component) throw new Error(`No harness case called "${name}"`);

mount(component, { target: document.body });
