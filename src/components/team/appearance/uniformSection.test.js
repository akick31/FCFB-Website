import { UNIFORM_SECTIONS, payloadFrom } from './appearanceSections';

test('a graphic set to none clears the logo without writing dead mode and source keys', () => {
    const payload = payloadFrom(UNIFORM_SECTIONS, { helmet_graphic: 'NONE' });
    expect(payload.has_logo).toBe(false);
    expect(payload).not.toHaveProperty('helmet_logo_mode');
    expect(payload).not.toHaveProperty('helmet_logo_source');
});

test('the alternate helmet graphic writes its own mode and source keys', () => {
    const form = {};
    UNIFORM_SECTIONS.forEach((section) =>
        section.fields.forEach((definition) => {
            if (definition.transient || definition.type === 'subheading' || definition.type === 'divider') {
                return;
            }
            form[definition.key] = definition.type === 'color' || definition.type === 'optionalColor' ? '#112233' : '';
        })
    );
    form.helmet_graphic = 'SECONDARY';
    form.alt_helmet_graphic = 'UPLOADED';
    const payload = payloadFrom(UNIFORM_SECTIONS, form);
    expect(payload.has_logo).toBe(true);
    expect(payload.helmet_logo_mode).toBe('MAIN');
    expect(payload.helmet_logo_source).toBe('SECONDARY');
    expect(payload.alt_has_logo).toBe(true);
    expect(payload.alt_helmet_logo_mode).toBe('UPLOAD');
});
