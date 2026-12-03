import apiClient from './apiClient';

export const getTimeSlotPreview = async (season, week) => {
    try {
        const response = await apiClient.get('/schedule/time-slots/preview', {
            params: { season, week },
        });
        return Array.isArray(response.data) ? response.data : [];
    } catch (error) {
        console.error('Failed to fetch time slot preview:');
        if (error.response) {
            throw new Error(error.response.data.error || 'Failed to fetch time slot preview');
        }
        throw new Error('An unexpected error occurred while fetching the time slot preview');
    }
};

export const assignTimeSlots = async (season, week) => {
    try {
        const response = await apiClient.post('/schedule/time-slots', null, {
            params: { season, week },
        });
        return response.data;
    } catch (error) {
        console.error('Failed to assign time slots:');
        if (error.response) {
            throw new Error(error.response.data.error || 'Failed to assign time slots');
        }
        throw new Error('An unexpected error occurred while assigning time slots');
    }
};
