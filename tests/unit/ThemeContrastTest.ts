/**
 * @jest-environment node
 */
import themes from '@styles/theme';

const getRelativeLuminance = (hexColor: string) => {
    const channels = hexColor
        .replace('#', '')
        .match(/.{2}/g)
        ?.map((channel) => parseInt(channel, 16) / 255);

    if (!channels || channels.length !== 3) {
        throw new Error(`Unsupported color format: ${hexColor}`);
    }

    const [red, green, blue] = channels.map((channel) => (channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4));
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

const getContrastRatio = (foreground: string, background: string) => {
    const foregroundLuminance = getRelativeLuminance(foreground);
    const backgroundLuminance = getRelativeLuminance(background);
    const lighter = Math.max(foregroundLuminance, backgroundLuminance);
    const darker = Math.min(foregroundLuminance, backgroundLuminance);

    return (lighter + 0.05) / (darker + 0.05);
};

describe('theme color contrast', () => {
    it('uses a WCAG-compliant foreground color on success backgrounds', () => {
        Object.values(themes).forEach((theme) => {
            [theme.success, theme.successHover, theme.successPressed].forEach((successBackground) => {
                expect(getContrastRatio(theme.buttonSuccessText, successBackground)).toBeGreaterThanOrEqual(3);
            });
        });
    });
});
