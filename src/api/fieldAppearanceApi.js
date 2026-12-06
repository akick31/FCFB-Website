import apiClient from './apiClient';
import { apiFailure } from './apiFailure';

const fetchData = async (path, params, fallback) => {
    try {
        const response = await apiClient.get(path, { params });
        return response.data;
    } catch (error) {
        throw apiFailure(error, fallback);
    }
};

const saveData = async (path, params, body, fallback) => {
    try {
        const response = await apiClient.put(path, body, { params });
        return response.data;
    } catch (error) {
        throw apiFailure(error, fallback);
    }
};

export const getBowlFields = () => fetchData('/bowl-field/all', undefined, 'Failed to load bowl fields');

export const getBowlField = (bowl) => fetchData('/bowl-field', { bowl }, 'Failed to load bowl field');

export const updateBowlField = (bowl, body) => saveData('/bowl-field', { bowl }, body, 'Failed to save bowl field');

export const getPlayoffFields = () =>
    fetchData('/postseason-field/playoff/all', undefined, 'Failed to load playoff fields');

export const updatePlayoffField = (round, body) =>
    saveData('/postseason-field/playoff', { round }, body, 'Failed to save playoff field');

export const getConferenceChampionshipField = (conference) =>
    fetchData(
        '/postseason-field/conference-championship',
        { conference },
        'Failed to load conference championship field'
    );

export const updateConferenceChampionshipField = (conference, body) =>
    saveData(
        '/postseason-field/conference-championship',
        { conference },
        body,
        'Failed to save conference championship field'
    );

const blobError = async (body) => {
    if (!(body instanceof Blob)) {
        return undefined;
    }
    try {
        const parsed = JSON.parse(await body.text());
        return typeof parsed.error === 'string' ? parsed.error : undefined;
    } catch {
        return undefined;
    }
};

export const renderPostseasonPreview = async (request) => {
    try {
        const response = await apiClient.post('/appearance-preview/postseason', request, { responseType: 'blob' });
        return response.data;
    } catch (error) {
        throw new Error((await blobError(error.response?.data)) || 'Failed to render preview');
    }
};

export const updateBowlMeta = (bowl, body) => saveData('/bowl-field/meta', { bowl }, body, 'Failed to update bowl');

export const getGameField = (gameId) => fetchData('/game-field', { gameId }, 'Failed to load game field');

export const updateGameField = (gameId, body) => saveData('/game-field', { gameId }, body, 'Failed to save game field');
