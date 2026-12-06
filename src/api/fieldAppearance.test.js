import { renderPostseasonPreview } from './fieldAppearanceApi';
import apiClient from './apiClient';

jest.mock('./apiClient', () => ({
    __esModule: true,
    default: { get: jest.fn(), post: jest.fn() },
}));

beforeEach(() => {
    jest.clearAllMocks();
});

test('resolves with the rendered blob so the caller owns the object URL', async () => {
    const blob = new Blob([Buffer.from('png-bytes')], { type: 'image/png' });
    apiClient.post.mockResolvedValue({ data: blob });
    await expect(renderPostseasonPreview({ category: 'BOWL', bowl: 'Orange' })).resolves.toBe(blob);
    expect(apiClient.post).toHaveBeenCalledWith(
        '/appearance-preview/postseason',
        { category: 'BOWL', bowl: 'Orange' },
        { responseType: 'blob' }
    );
});

test('surfaces the backend error message from a blob error body', async () => {
    apiClient.post.mockRejectedValue({
        response: {
            status: 400,
            data: new Blob([JSON.stringify({ error: 'No past game to preview' })], { type: 'application/json' }),
        },
    });
    await expect(renderPostseasonPreview({ category: 'BOWL', bowl: 'Orange' })).rejects.toThrow(
        'No past game to preview'
    );
});

test('falls back to the generic message when the error body is not a json blob', async () => {
    apiClient.post.mockRejectedValue(new Error('Network Error'));
    await expect(renderPostseasonPreview({ category: 'BOWL', bowl: 'Orange' })).rejects.toThrow(
        'Failed to render preview'
    );
});
