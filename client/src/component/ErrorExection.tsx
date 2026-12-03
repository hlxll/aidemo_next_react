import type { ErrorInfo } from "react";
import React from "react";

class ErrorExecution extends React.Component {
    constructor(props) {
        super(props);
    }
    state = { error: null };
    static getDerivedStateFromError(error) {
        console.error(error);
        return { error };
    }
    componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
        console.error(error, errorInfo);
    }
    render() {
        const { children } = this.props;
        return (
            <>
                {
                    this.state.error ? <div>出错了</div> : children
                }
            </>
        );
    }
}
export default ErrorExecution;