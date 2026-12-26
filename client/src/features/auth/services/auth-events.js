let authFailureHandler = null;

export const setAuthFailureHandler = (handler) => {
    authFailureHandler = handler;
};

export const notifyAuthFailure = () => {
    authFailureHandler?.();
};