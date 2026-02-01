import { RelatedTerm, Language } from '@/types';

/**
 * Formats a term with its acronym: "Term (Acronym)" or just "Term"
 */
export const formatTermWithAcronym = (term: string | null, acronym: string | null): string => {
    if (!term) return '';
    if (!acronym) return term;
    return `${term} (${acronym})`;
};

/**
 * Formats a term with its acronym and "also called" field
 */
export const formatFullTerm = (
    term: string | null,
    acronym: string | null,
    socalled: string | null,
    isRtl: boolean = false
): string => {
    let result = formatTermWithAcronym(term, acronym);
    if (socalled) {
        result += isRtl ? ` [${socalled}]` : ` [${socalled}]`;
    }
    return result;
};

/**
 * Gets the label of a related term in a specific language
 */
export const getRelatedTermLabel = (related: RelatedTerm, lang: Language): string => {
    const label = related[lang];
    return label || related.ENGLISH || related.FRENCH || related.ARABIC || '';
};
