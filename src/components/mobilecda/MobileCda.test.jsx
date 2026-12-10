import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import MobileCda from './MobileCda';
import { CONTACT_EMAIL, MOBILECDA_APP_URL, MOBILECDA_PRIVACY_URL } from '../../config';

function renderPage() {
    return render(
        <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <MobileCda />
        </MemoryRouter>
    );
}

test('describes the app and links to the privacy policy and support', () => {
    renderPage();

    expect(screen.getByRole('heading', { level: 1, name: /Diagnostics and ECU flashing/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'ECU programming through a wiTECH VCI' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Read the mobileCDA Privacy Policy' })).toHaveAttribute('href', MOBILECDA_PRIVACY_URL);
    expect(screen.getByRole('link', { name: CONTACT_EMAIL })).toHaveAttribute('href', expect.stringContaining(`mailto:${CONTACT_EMAIL}`));
    expect(screen.getByRole('link', { name: 'See the screens' })).toHaveAttribute('href', '#screens');
});

test('links to the mobileCDA web app from the hero and the requirements', () => {
    renderPage();

    const openApp = screen.getByRole('link', { name: 'Open mobileCDA' });
    expect(openApp).toHaveAttribute('href', MOBILECDA_APP_URL);
    expect(openApp).toHaveClass('mcda-cta-primary');
    expect(screen.getByRole('link', { name: 'See the screens' })).toHaveClass('mcda-cta-secondary');

    const needs = screen.getByRole('region', { name: 'What you need' });
    expect(within(needs).getByRole('link', { name: 'mobileCDA account' })).toHaveAttribute('href', MOBILECDA_APP_URL);
});

test('lists the supported interfaces, including USB OTG', () => {
    renderPage();

    const adapters = screen.getByRole('region', { name: 'Bluetooth, Wi-Fi and USB OTG interfaces' });
    expect(within(adapters).getByText(/wiTECH VCI \(MicroPod\), connected over Wi-Fi .* or by USB OTG/)).toBeInTheDocument();
    expect(within(adapters).getByText(/OpenPort and Scanmatik interfaces also connect over USB OTG/)).toBeInTheDocument();

    const needs = screen.getByRole('region', { name: 'What you need' });
    expect(within(needs).getByText(/OpenPort and Scanmatik interfaces also work/)).toBeInTheDocument();
});

test('every screenshot has descriptive alt text', () => {
    renderPage();

    const gallery = screen.getByRole('region', { name: 'Screens' });
    const images = within(gallery).getAllByRole('img');
    expect(images).toHaveLength(8);
    images.forEach((img) => expect(img.getAttribute('alt').length).toBeGreaterThan(20));
});

test('opens a screenshot in the lightbox and steps through the gallery', async () => {
    const user = userEvent.setup();
    renderPage();

    const gallery = screen.getByRole('region', { name: 'Screens' });
    await user.click(within(gallery).getByRole('button', { name: /Enlarge screenshot: Home:/ }));

    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText('Home: The selected vehicle and the tools available for it.')).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: 'Previous image' })).toBeDisabled();

    await user.click(within(dialog).getByRole('button', { name: 'Next image' }));
    expect(within(screen.getByRole('dialog')).getByText(/Topology: The gateway/)).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});
