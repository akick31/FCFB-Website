export const apiFailure = (error, fallback) => {
    if (!error.response) {
        console.error(`${fallback}:`, error);
    }
    return new Error(error.response?.data?.error || fallback);
};
