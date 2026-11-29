import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';

import type { Language, PreferredLanguagesConfig } from '../types';

/* eslint-disable camelcase */

const de_DE: Language = {
	locale: 'de_DE',
	nativeName: 'Deutsch',
	lang: 'de',
	installed: true,
};

const fr_FR: Language = {
	locale: 'fr_FR',
	nativeName: 'Français',
	lang: 'fr',
	installed: true,
};

const config: PreferredLanguagesConfig = {
	currentLocale: 'de_DE',
	preferredLanguages: [ de_DE ],
	allLanguages: [ de_DE, fr_FR ],
	hasMissingTranslations: false,
	showOptionSiteDefault: false,
};

const pluginRow = `
	<tr class="plugin-row">
		<th><span id="preferred-languages-label">Language</span></th>
		<td><div id="preferred-languages-root"></div></td>
	</tr>
`;

async function loadEntryPoint() {
	await import( '../preferred-languages' );
	await waitFor( () =>
		expect(
			screen.getByRole( 'listbox', { name: 'Language' } )
		).toBeInTheDocument()
	);
}

describe( 'preferred-languages entry point', () => {
	beforeEach( () => {
		vi.resetModules();
		window.PreferredLanguages = config;
		window.HTMLElement.prototype.scrollIntoView = vi.fn();
	} );

	afterEach( () => {
		document.body.className = '';
		document.body.innerHTML = '';
	} );

	it( 'replaces the user profile language setting', async () => {
		document.body.innerHTML = `
			<table><tbody>
				<tr class="user-language-wrap"><td><select id="locale"></select></td></tr>
				${ pluginRow }
			</tbody></table>
		`;

		await loadEntryPoint();

		expect(
			document.querySelector( '.user-language-wrap' )
		).not.toBeInTheDocument();
		expect( document.querySelector( '#locale' ) ).not.toBeInTheDocument();
		expect(
			screen.getByRole( 'option', { name: 'Deutsch' } )
		).toBeVisible();
	} );

	it( 'replaces the site language setting', async () => {
		document.body.className = 'options-general-php';
		document.body.innerHTML = `
			<table><tbody>
				<tr><td><select id="WPLANG"></select></td></tr>
				${ pluginRow }
			</tbody></table>
		`;

		await loadEntryPoint();

		expect( document.querySelector( '#WPLANG' ) ).not.toBeInTheDocument();
		expect( document.querySelectorAll( 'tr' ) ).toHaveLength( 1 );
	} );

	it( 'replaces the network default language setting', async () => {
		document.body.className = 'network-admin settings-php';
		document.body.innerHTML = `
			<table><tbody>
				<tr><td><select id="WPLANG"></select></td></tr>
				${ pluginRow }
			</tbody></table>
		`;

		await loadEntryPoint();

		expect( document.querySelector( '#WPLANG' ) ).not.toBeInTheDocument();
		expect( document.querySelectorAll( 'tr' ) ).toHaveLength( 1 );
	} );
} );
