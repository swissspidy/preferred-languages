import { describe, expect, it, vi } from 'vitest';
import {
	fireEvent,
	queryByRole,
	render,
	screen,
	waitFor,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import type { Language } from '../../types';
import PreferredLanguages from '../PreferredLanguages';
import { BACKSPACE, DOWN, END, HOME, UP } from '@wordpress/keycodes';

/* eslint-disable camelcase */

const de_DE: Language = {
	locale: 'de_DE',
	nativeName: 'Deutsch',
	lang: 'de',
	installed: true,
};

const en_GB: Language = {
	locale: 'en_GB',
	nativeName: 'English (UK)',
	lang: 'en',
	installed: true,
};

const fr_FR: Language = {
	locale: 'fr_FR',
	nativeName: 'Français',
	lang: 'fr',
	installed: true,
};

const es_ES: Language = {
	locale: 'es_ES',
	nativeName: 'Español',
	lang: 'es',
	installed: false,
};

const it_IT: Language = {
	locale: 'it_IT',
	nativeName: 'Italiano',
	lang: 'it',
	installed: false,
};

const scrollIntoView = vi.fn();
window.HTMLElement.prototype.scrollIntoView = scrollIntoView;

/**
 * Workaround to trigger keyboard events.
 *
 * @see https://github.com/WordPress/gutenberg/issues/45777
 */

function moveUp() {
	fireEvent.keyDown( screen.getByRole( 'listbox' ), {
		key: 'ArrowUp',
		keyCode: UP,
		altKey: true,
	} );
}

function moveDown() {
	fireEvent.keyDown( screen.getByRole( 'listbox' ), {
		key: 'ArrowDown',
		keyCode: DOWN,
		altKey: true,
	} );
}

function selectPrevious() {
	fireEvent.keyDown( screen.getByRole( 'listbox' ), {
		key: 'ArrowUp',
		keyCode: UP,
	} );
}

function selectNext() {
	fireEvent.keyDown( screen.getByRole( 'listbox' ), {
		key: 'ArrowDown',
		keyCode: DOWN,
	} );
}

function selectFirst() {
	fireEvent.keyDown( screen.getByRole( 'listbox' ), {
		key: 'Home',
		keyCode: HOME,
	} );
}

function selectLast() {
	fireEvent.keyDown( screen.getByRole( 'listbox' ), {
		key: 'End',
		keyCode: END,
	} );
}

function removeLocale() {
	fireEvent.keyDown( screen.getByRole( 'listbox' ), {
		key: 'Backspace',
		keyCode: BACKSPACE,
	} );
}

function addLocale() {
	fireEvent.keyDown( screen.getByRole( 'listbox' ), {
		key: 'A',
		keyCode: 65,
		altKey: true,
	} );
}

describe( 'PreferredLanguages', () => {
	it( 'shows missing translations notice', () => {
		render(
			<PreferredLanguages
				allLanguages={ [] }
				preferredLanguages={ [] }
				hasMissingTranslations
			/>
		);

		// Found multiple times due to aria-live.
		expect(
			screen.getAllByText( /Some of the languages are not installed/ )
		).not.toHaveLength( 0 );
	} );

	it( 'populates hidden form field', () => {
		render(
			<PreferredLanguages
				allLanguages={ [ de_DE, en_GB, fr_FR, es_ES ] }
				preferredLanguages={ [ de_DE, en_GB, fr_FR ] }
			/>
		);

		const hiddenInput = document.querySelector(
			'input[name="preferred_languages"][type="hidden"]'
		);

		expect( hiddenInput ).toHaveValue( 'de_DE,en_GB,fr_FR' );
	} );

	it( 'adds language to list', async () => {
		render(
			<PreferredLanguages
				allLanguages={ [ de_DE, en_GB, fr_FR, es_ES ] }
				preferredLanguages={ [ de_DE, fr_FR ] }
			/>
		);

		const add = screen.getByRole( 'button', { name: /Add/ } );
		await userEvent.click( add );
	} );

	it( 're-populates selected locale when empty dropdown is filled again', async () => {
		render(
			<PreferredLanguages
				allLanguages={ [ de_DE, fr_FR, es_ES ] }
				preferredLanguages={ [ de_DE, fr_FR ] }
			/>
		);

		const add = screen.getByRole( 'button', { name: /Add/ } );
		const remove = screen.getByRole( 'button', { name: /Remove/ } );
		const dropdown = screen.getByRole( 'combobox' );

		expect( add ).not.toBeDisabled();
		expect( dropdown ).not.toBeDisabled();
		expect( dropdown ).toHaveValue( 'es_ES' );

		await userEvent.click( add );

		await waitFor( () => {
			expect(
				screen.getByRole( 'option', { name: /Español/ } )
			).toHaveAttribute( 'aria-selected', 'true' );

			expect( dropdown ).toHaveValue( 'unavailable' );
			expect( dropdown ).toBeDisabled();
			expect(
				screen.getByRole( 'button', { name: /Add/ } )
			).toBeDisabled();
		} );

		await userEvent.click( remove );

		await waitFor( () => {
			expect( dropdown ).toHaveValue( 'es_ES' );
			expect( dropdown ).not.toBeDisabled();
			expect(
				screen.getByRole( 'button', { name: /Add/ } )
			).not.toBeDisabled();
		} );
	} );

	it( 'changes selection with arrow keys', () => {
		render(
			<PreferredLanguages
				allLanguages={ [ de_DE, en_GB, fr_FR ] }
				preferredLanguages={ [ de_DE, en_GB, fr_FR ] }
			/>
		);

		const isSelected = ( name: RegExp ) =>
			expect( screen.getByRole( 'option', { name } ) ).toHaveAttribute(
				'aria-selected',
				'true'
			);

		screen.getByRole( 'listbox' ).focus();

		isSelected( /Deutsch/ );

		selectPrevious();
		isSelected( /Deutsch/ );

		selectNext();
		isSelected( /English/ );

		selectNext();
		isSelected( /Français/ );

		selectNext();
		isSelected( /Français/ );

		selectPrevious();
		isSelected( /English/ );

		// Remove all locales, then make sure the shortcuts are no-ops.
		removeLocale();
		removeLocale();
		removeLocale();

		expect(
			queryByRole( screen.getByRole( 'listbox' ), 'option' )
		).not.toBeInTheDocument();

		selectPrevious();
		selectNext();
		selectFirst();
		selectLast();

		expect(
			queryByRole( screen.getByRole( 'listbox' ), 'option' )
		).not.toBeInTheDocument();
	} );

	it( 'supports keyboard shortcuts', async () => {
		render(
			<PreferredLanguages
				allLanguages={ [ de_DE, en_GB, fr_FR, es_ES, it_IT ] }
				preferredLanguages={ [ de_DE, fr_FR, it_IT ] }
			/>
		);

		const listbox = screen.getByRole( 'listbox' );
		const dropdown = screen.getByRole( 'combobox' );

		expect(
			screen.getByRole( 'option', { name: /Deutsch/ } )
		).toHaveAttribute( 'aria-selected', 'true' );

		expect(
			screen.getByRole( 'button', { name: /Move up/ } )
		).toBeDisabled();
		expect(
			screen.getByRole( 'button', { name: /Move down/ } )
		).not.toBeDisabled();

		listbox.focus();

		moveDown();
		moveDown();
		moveDown();

		expect(
			screen.getByRole( 'button', { name: /Move up/ } )
		).not.toBeDisabled();
		expect(
			screen.getByRole( 'button', { name: /Move down/ } )
		).toBeDisabled();

		selectFirst();

		expect(
			screen.getByRole( 'option', { name: /Français/ } )
		).toHaveAttribute( 'aria-selected', 'true' );

		selectFirst();

		expect(
			screen.getByRole( 'option', { name: /Français/ } )
		).toHaveAttribute( 'aria-selected', 'true' );

		expect(
			screen.getByRole( 'button', { name: /Move up/ } )
		).toBeDisabled();

		selectLast();

		expect(
			screen.getByRole( 'option', { name: /Deutsch/ } )
		).toHaveAttribute( 'aria-selected', 'true' );

		selectLast();

		expect(
			screen.getByRole( 'option', { name: /Deutsch/ } )
		).toHaveAttribute( 'aria-selected', 'true' );

		expect(
			screen.getByRole( 'button', { name: /Move down/ } )
		).toBeDisabled();

		moveUp();
		moveUp();
		moveUp();

		expect(
			screen.getByRole( 'button', { name: /Move down/ } )
		).not.toBeDisabled();

		removeLocale();

		expect(
			queryByRole( listbox, 'option', { name: /Deutsch/ } )
		).not.toBeInTheDocument();
		expect(
			queryByRole( dropdown, 'option', { name: /Deutsch/ } )
		).toBeInTheDocument();

		removeLocale();
		removeLocale();

		expect(
			screen.getByRole( 'button', { name: /Remove/ } )
		).toBeDisabled();

		removeLocale();

		expect(
			screen.getByRole( 'button', { name: /Remove/ } )
		).toBeDisabled();

		selectFirst();

		selectLast();

		expect(
			screen.getByRole( 'button', { name: /Remove/ } )
		).toBeDisabled();

		fireEvent.change( dropdown, { target: { value: 'en_GB' } } );
		expect( dropdown ).toHaveValue( 'en_GB' );

		addLocale();

		expect(
			queryByRole( listbox, 'option', { name: /English/ } )
		).toBeInTheDocument();

		expect( dropdown ).toHaveValue( 'fr_FR' );

		addLocale();

		expect( dropdown ).toHaveValue( 'de_DE' );

		addLocale();

		expect( dropdown ).toHaveValue( 'es_ES' );

		addLocale();

		expect( dropdown ).toHaveValue( 'it_IT' );

		addLocale();

		expect( dropdown ).toBeDisabled();

		addLocale();

		expect( dropdown ).toBeDisabled();
	} );

	it( 'adds a spinner when saving new translations', async () => {
		const { container } = render(
			<PreferredLanguages
				allLanguages={ [ de_DE, es_ES, fr_FR ] }
				preferredLanguages={ [ es_ES ] }
			/>,
			{
				wrapper: ( { children } ) => (
					<form onSubmit={ ( e ) => e.preventDefault() }>
						{ children }
						<input type="submit" id="submit" value="Submit" />
					</form>
				),
			}
		);

		const submitButton = screen.getByRole( 'button', { name: 'Submit' } );
		await userEvent.click( submitButton );
		const spinner = container.querySelector( '.language-install-spinner' );
		expect( spinner ).toBeInTheDocument();
	} );

	it( 'does not add a spinner if there is no matching submit button', async () => {
		const { container } = render(
			<PreferredLanguages
				allLanguages={ [ de_DE, es_ES, fr_FR ] }
				preferredLanguages={ [ es_ES ] }
			/>,
			{
				wrapper: ( { children } ) => (
					<form onSubmit={ ( e ) => e.preventDefault() }>
						{ children }
						<input
							type="submit"
							id="anothersubmit"
							value="Submit"
						/>
					</form>
				),
			}
		);

		const submitButton = screen.getByRole( 'button', { name: 'Submit' } );
		await userEvent.click( submitButton );
		const spinner = container.querySelector( '.language-install-spinner' );
		expect( spinner ).not.toBeInTheDocument();
	} );
} );

/* eslint-enable camelcase */
