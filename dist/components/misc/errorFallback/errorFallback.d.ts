import * as React from "react";
type ErrorFallbackProps = {
    children?: React.ReactNode;
    onError?: (error: Error, info: React.ErrorInfo) => void;
};
declare class ErrorFallback extends React.PureComponent<ErrorFallbackProps, {
    error: boolean;
}> {
    constructor(props: ErrorFallbackProps | Readonly<ErrorFallbackProps>);
    static getDerivedStateFromError(): {
        error: boolean;
    };
    componentDidCatch(error: Error, info: React.ErrorInfo): void;
    render(): React.JSX.Element;
}
export { ErrorFallback };
