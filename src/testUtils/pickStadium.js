import { fireEvent, screen } from '@testing-library/react';

export const openStadiumPicker = (label) => {
    const input = screen.getByLabelText(label);
    fireEvent.mouseDown(input);
    return input;
};

export const stadiumOptionNames = (label) => {
    openStadiumPicker(label);
    return screen.queryAllByRole('option').map((option) => option.textContent);
};

// Match an option whose own text (not a prefixed sibling's) equals `name`, so
// "State Field" never resolves to "State Field South".
const optionByName = (options, name) =>
    options.find((option) =>
        [...option.querySelectorAll('*')].some(
            (element) => element.childElementCount === 0 && element.textContent === name
        )
    );

export const pickStadium = async (label, name) => {
    openStadiumPicker(label);
    const options = await screen.findAllByRole('option');
    const match = optionByName(options, name);
    if (!match) {
        throw new Error(`No stadium option named "${name}"`);
    }
    fireEvent.click(match);
};
