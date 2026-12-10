import { useEffect } from "react";

export function usePageTitle(title) {
    useEffect(() => {
        document.title = title ? `${title} — Verb` : 'Verb — Project Management for Dev Teams';
        return () => {
            document.title = 'Verb — Project Management for Dev Teams';
        };
    }, [title]);
}
