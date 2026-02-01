/**
 * Word Export Utility
    * Generates.docx files with book dictionary format for the multilingual dictionary.
 * Matches style and formatting of original PHP implementation(ExportWord.php).
 */

interface ImageInfo {
    buffer: ArrayBuffer;
    width: number;
    height: number;
}

/**
 * Helper to get image dimensions in browser
 */
async function getImageDimensions(blob: Blob): Promise<{ width: number; height: number }> {
    return new Promise((resolve) => {
        const url = URL.createObjectURL(blob);
        const img = new Image();
        img.onload = () => {
            const dims = { width: img.width, height: img.height };
            URL.revokeObjectURL(url);
            resolve(dims);
        };
        img.onerror = () => {
            URL.revokeObjectURL(url);
            resolve({ width: 0, height: 0 });
        };
        img.src = url;
    });
}


import {
    Document,
    Packer,
    Paragraph,
    TextRun,
    Table,
    TableRow,
    TableCell,
    WidthType,
    AlignmentType,
    HeadingLevel,
    PageBreak,
    Header,
    Footer,
    PageNumber,
    ShadingType,
    TableOfContents,
    convertMillimetersToTwip,
    SectionType,
    ImageRun,
    FrameAnchorType,
    VerticalAlign,
} from 'docx';
import { saveAs } from 'file-saver';
import type { Term, TermWithRelations, DisplaySettings, Language, RelatedTerm, AppendixWithTerms } from '@/types';

// Colors array from Connection.php
const THUMB_INDEX_COLORS = [
    'FF0000', // Red
    '00FF00', // Lime
    '0000FF', // Blue
    'FFFF00', // Yellow
    'FF00FF', // Magenta
    '00FFFF', // Cyan
    'FFA500', // Orange
    'A52A2A', // Brown
    '808080', // Gray
    '800000', // Maroon
    '008000', // Green
    '000080', // Navy
    'FFD700', // Gold
    'FF6347', // Tomato
    '8A2BE2', // BlueViolet
    '800080', // Purple
    '4B0082', // Indigo
    '2E8B57', // SeaGreen
    '6B8E23', // OliveDrab
    'B22222', // FireBrick
    'FF1493', // DeepPink
    '4682B4', // SteelBlue
    '00CED1', // DarkTurquoise
    'FF4500', // OrangeRed
    'BDB76B', // DarkKhaki
    '8B008B', // DarkMagenta
    '556B2F', // DarkOliveGreen
    'FFA07A', // LightSalmon
];

// Types for export configuration
export interface ExportConfig {
    terms: TermWithRelations[];
    appendixes?: AppendixWithTerms[];
    displaySettings: DisplaySettings;
    orderLanguage: Language;
    title?: string;
}

// Helper to determine if we should use dictionary or tabular format
function shouldUseDictionaryFormat(displaySettings: DisplaySettings): boolean {
    const { languages } = displaySettings;
    return (
        (languages.ENGLISH.visible && languages.ENGLISH.fields.definition) ||
        (languages.FRENCH.visible && languages.FRENCH.fields.definition) ||
        (languages.ARABIC.visible && languages.ARABIC.fields.definition)
    );
}

// Helper to generate dynamic localized title
function generateExportTitle(config: ExportConfig): string {
    const { displaySettings, orderLanguage } = config;
    const isDictionary = shouldUseDictionaryFormat(displaySettings);
    const visibleLangs = (['ENGLISH', 'FRENCH', 'ARABIC'] as Language[]).filter(
        l => displaySettings.languages[l].visible
    );

    // Language names in main language
    const langNames: Record<Language, Record<Language, string>> = {
        ENGLISH: { ENGLISH: 'English', FRENCH: 'French', ARABIC: 'Arabic' },
        FRENCH: { ENGLISH: 'Anglais', FRENCH: 'Français', ARABIC: 'Arabe' },
        ARABIC: { ENGLISH: 'إنجليزي', FRENCH: 'فرنسي', ARABIC: 'عربي' },
    };

    const mainLangNames = langNames[orderLanguage];

    // Sort secondary languages (English > French > Arabic, but excluding orderLanguage from secondary)
    const secondaryPriority = { ENGLISH: 1, FRENCH: 2, ARABIC: 3 };
    const secondaryLangs = visibleLangs.filter(l => l !== orderLanguage);
    secondaryLangs.sort((a, b) => secondaryPriority[a] - secondaryPriority[b]);

    const langPart = secondaryLangs.length > 0
        ? (orderLanguage === 'ARABIC' ? '، ' : ', ') + mainLangNames[orderLanguage] + ' – ' + secondaryLangs.map(l => mainLangNames[l]).join(' – ')
        : '';

    if (orderLanguage === 'ENGLISH') {
        const type = isDictionary ? "Dictionary of computer science" : "Glossary of computer science";
        return `${type}${langPart}`;
    } else if (orderLanguage === 'FRENCH') {
        const type = isDictionary ? "Dictionnaire de l'informatique" : "Glossaire informatique";
        return `${type}${langPart}`;
    } else {
        const type = isDictionary ? "قاموس الإعلام الآلي" : "معجم الإعلام الآلي";
        return `${type}${langPart}`;
    }
}

// Get first character for grouping (normalizing for alphabetic ordering matching PHP)
function getFirstChar(term: Term, language: Language): string {
    const value = term[language] || '';
    if (!value) return '#';

    const firstChar = value.charAt(0);
    const firstCharUpper = firstChar.toUpperCase();

    // Special chars array from PHP
    const specialChars = ['#', '@', 'δ', 'Δ', 'λ', 'µ'];

    // Handle number
    if (/[0-9]/.test(firstChar)) return '#';

    // Handle special chars
    if (specialChars.includes(firstChar)) return '#';

    // Handle Arabic variations
    if (language === 'ARABIC') {
        // Regex for Arabic range
        if (/[\u0600-\u06FF]/.test(firstChar)) {
            if (['أ', 'إ', 'آ'].includes(firstCharUpper)) return 'ا';
            return firstCharUpper;
        }
    }

    // Check latin alpha
    if (/[A-Za-z]/.test(firstChar)) {
        return firstCharUpper.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    }

    // Fallback
    return '#';
}

// Group terms by first character and sort within groups
function groupTermsByLetter(terms: TermWithRelations[], language: Language): Map<string, TermWithRelations[]> {
    const groups = new Map<string, TermWithRelations[]>();

    // Initial sort by Term and Definition Number
    const sorted = [...terms].sort((a, b) => {
        const valA = (a[language] || '').toLowerCase();
        const valB = (b[language] || '').toLowerCase();
        if (valA < valB) return -1;
        if (valA > valB) return 1;

        const defA = (a[`${language}DEFINITIONNBR` as keyof Term] as number) || 0;
        const defB = (b[`${language}DEFINITIONNBR` as keyof Term] as number) || 0;
        return defA - defB;
    });

    for (const term of sorted) {
        const letter = getFirstChar(term, language);
        if (!groups.has(letter)) {
            groups.set(letter, []);
        }
        groups.get(letter)!.push(term);
    }

    return groups;
}

// Build term display text for a language (without definition)
function buildTermText(
    term: Term,
    language: Language,
    fields: DisplaySettings['languages']['ENGLISH']['fields']
): string {
    const langUpper = language;
    let text = term[langUpper] || '';
    // Fix: If Arabic field contains only Latin chars, force LTR order for Word export
    if (language === 'ARABIC' && text && /^[A-Za-z0-9 .,'"()\-\/]+$/.test(text)) {
        // Add LRM character to force LTR in Word
        text = '\u200E' + text;
    }

    // Add definition number if exists (Requirement: Y (Definition number if exist))
    const defNbr = term[`${langUpper}DEFINITIONNBR` as keyof Term] as number;
    if (defNbr > 0) {
        text += ` ${defNbr}`;
    }

    if (fields.acronym) {
        const acronym = term[`${langUpper}ACRONYM` as keyof Term] as string | null;
        if (acronym) text += ` (${acronym})`;
    }

    if (fields.socalled) {
        const soCalledTitle = ' / ';
        const socalled = term[`${langUpper}SOCALLED` as keyof Term] as string | null;
        if (socalled) text += `${soCalledTitle}${socalled}`;
    }

    return text;
}

// Get languages subtitle for title page
function getLanguagesSubtitle(displaySettings: DisplaySettings, orderLanguage: Language): string {
    const subtitles: string[] = [];

    if (orderLanguage === 'ENGLISH') {
        subtitles.push('English');
        if (displaySettings.languages.FRENCH.visible) subtitles.push('French');
        if (displaySettings.languages.ARABIC.visible) subtitles.push('Arabic');
    } else if (orderLanguage === 'FRENCH') {
        subtitles.push('Français');
        if (displaySettings.languages.ENGLISH.visible) subtitles.push('Anglais');
        if (displaySettings.languages.ARABIC.visible) subtitles.push('Arabe');
    } else {
        subtitles.push('عربي');
        if (displaySettings.languages.ENGLISH.visible) subtitles.push('إنجليزي');
        if (displaySettings.languages.FRENCH.visible) subtitles.push('فرنسي');
    }

    return subtitles.join(' - ');
}

// Check if a term is an acronym (logic based on connection.php: checks if ENGLISH matches ENGLISHACRONYM of any term, simplified here to check if it HAS values in acronym fields that equal title)
// Actually original logic queries DB. Here we can check if self is acronym or just skip check as simpler logic.
// We'll trust the input data.

function crossReferencePrint(
    paragraphChildren: (TextRun | ImageRun)[],
    terms: RelatedTerm[],
    title: string,
    language: Language
) {
    // Logic from PHP crossReferencePrint
    // If displayChecked usually handled by caller.
    if (terms.length === 0) return;

    const isAr = language === 'ARABIC';
    const separator = isAr ? "، " : ", ";
    const fullStop = isAr ? " ." : ". "; // Note: PHP logic puts period after last item
    const threePoints = isAr ? "… " : "… ";

    const labelFont = isAr ? 'Arabic Typesetting' : 'Calibri';
    const labelFontAr = '(A) Arslan Wessam B';
    const labelSizeAr = 28; // 14pt

    const contentFont = isAr ? 'Arabic Typesetting' : 'Times New Roman';
    const contentSize = isAr ? 28 : 20; // 14pt vs 10pt

    // Add Label
    paragraphChildren.push(
        new TextRun({
            text: title,
            italics: !isAr,
            font: isAr ? labelFontAr : labelFont,
            size: isAr ? labelSizeAr : contentSize,
            rightToLeft: isAr,
        })
    );

    // Add Terms
    const MAX_REFS = 10;
    let count = 0;

    for (let i = 0; i < terms.length; i++) {
        if (count >= MAX_REFS) {
            paragraphChildren.push(
                new TextRun({
                    text: threePoints,
                    font: contentFont,
                    size: contentSize,
                    rightToLeft: isAr,
                })
            );
            break;
        }

        const term = terms[i];
        const text = term[language];
        if (!text) continue;

        count++;

        // Term text
        paragraphChildren.push(
            new TextRun({
                text: text,
                font: contentFont,
                size: contentSize,
                rightToLeft: isAr,
            })
        );

        // Acronym
        const acronym = term[`${language}ACRONYM` as keyof RelatedTerm];
        if (acronym) {
            paragraphChildren.push(
                new TextRun({
                    text: ` (${acronym})`,
                    font: contentFont,
                    size: contentSize,
                    rightToLeft: isAr,
                })
            );
        }

        // Separator
        if (i < terms.length - 1 && count < MAX_REFS) {
            paragraphChildren.push(
                new TextRun({
                    text: separator,
                    font: contentFont,
                    size: contentSize,
                    rightToLeft: isAr,
                })
            );
        } else {
            paragraphChildren.push(
                new TextRun({
                    text: fullStop,
                    font: contentFont,
                    size: contentSize,
                    rightToLeft: isAr,
                })
            );
        }
    }
}


// Create dictionary format document (Refined)
function createDictionaryDocument(config: ExportConfig, imageBuffers: Map<string, ImageInfo>): Document {
    const { terms, displaySettings, orderLanguage } = config;
    const groups = groupTermsByLetter(terms, orderLanguage);

    // Note: Sections logic similar to previous, but now we include relations
    const sections: any[] = [];
    const isRtlOrder = orderLanguage === 'ARABIC';

    // --- Title Page ---
    const titleSection = {
        properties: {
            type: SectionType.NEXT_PAGE,
            biDi: isRtlOrder,
            page: {
                margin: {
                    top: convertMillimetersToTwip(12.7),
                    bottom: convertMillimetersToTwip(12.7),
                    left: convertMillimetersToTwip(20),
                    right: convertMillimetersToTwip(12.7),
                    mirrorMargins: true,
                },
            },
        },
        children: [
            new Paragraph({ children: [], spacing: { before: 4000 } }),
            new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                    new TextRun({
                        text: generateExportTitle(config),
                        bold: true,
                        size: 96,
                        font: 'Impact',
                    }),
                ],
                spacing: { before: 360 },
            }),
            new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                    new TextRun({
                        text: getLanguagesSubtitle(displaySettings, orderLanguage),
                        bold: true,
                        size: 48,
                        font: 'Cooper Black',
                    }),
                ],
                spacing: { after: 240 },
            }),
            new Paragraph({ children: [new PageBreak()] }),
            new TableOfContents('Table of Contents', {
                hyperlink: true,
                headingStyleRange: '1-1',
            }),
        ],
    };
    sections.push(titleSection);

    // --- Content ---
    let pos = 1;

    for (const [letter, letterTerms] of groups) {
        const contentChildren: Paragraph[] = [];

        // Header Letter
        contentChildren.push(
            new Paragraph({
                heading: HeadingLevel.HEADING_1,
                alignment: AlignmentType.CENTER,
                children: [
                    new TextRun({
                        text: letter,
                        bold: true,
                        size: 200,
                        font: isRtlOrder ? 'Arabic Typesetting' : 'Arial Black',
                    }),
                ],
            })
        );

        // Terms
        for (const term of letterTerms) {
            // Determine Languages Order
            const languagesToRender: Language[] = [];
            if (orderLanguage === 'ENGLISH') {
                if (displaySettings.languages.ENGLISH.visible) languagesToRender.push('ENGLISH');
                if (displaySettings.languages.FRENCH.visible) languagesToRender.push('FRENCH');
                if (displaySettings.languages.ARABIC.visible) languagesToRender.push('ARABIC');
            } else if (orderLanguage === 'FRENCH') {
                if (displaySettings.languages.FRENCH.visible) languagesToRender.push('FRENCH');
                if (displaySettings.languages.ENGLISH.visible) languagesToRender.push('ENGLISH');
                if (displaySettings.languages.ARABIC.visible) languagesToRender.push('ARABIC');
            } else {
                if (displaySettings.languages.ARABIC.visible) languagesToRender.push('ARABIC');
                if (displaySettings.languages.ENGLISH.visible) languagesToRender.push('ENGLISH');
                if (displaySettings.languages.FRENCH.visible) languagesToRender.push('FRENCH');
            }

            // Exclude non-visible languages
            languagesToRender.filter(l => displaySettings.languages[l].visible);

            for (const lang of languagesToRender) {
                const langSettings = displaySettings.languages[lang];
                const isAr = lang === 'ARABIC';
                const termValue = term[lang];

                // Skip if nothing to show
                if (!termValue && !langSettings.fields.definition) continue;

                let paragraphChildren: (TextRun | ImageRun)[] = [];

                // Fonts/Sizes
                const termFont = isAr ? 'Janna LT' : 'Calibri';
                const termSize = isAr ? 22 : 20;
                const defFont = isAr ? 'Arabic Typesetting' : 'Times New Roman';
                const defSize = isAr ? 28 : 20;

                // 1. Term Name
                if (termValue) {
                    paragraphChildren.push(
                        new TextRun({
                            text: termValue,
                            bold: true,
                            font: termFont,
                            size: termSize,
                            rightToLeft: isAr,
                        })
                    );
                }

                // 2. Definition Number
                if (term[`${lang}DEFINITIONNBR` as keyof Term] as number > 0) {
                    paragraphChildren.push(
                        new TextRun({
                            text: (term[`${lang}DEFINITIONNBR` as keyof Term] as number).toString(),
                            bold: true,
                            font: 'Calibri',
                            size: 20, // always calibri? PHP says Calibri/Bold/Superscript
                            superScript: true,
                        })
                    );
                }

                // 3. Acronym
                if (langSettings.fields.acronym) {
                    const acronym = term[`${lang}ACRONYM` as keyof Term] as string;
                    if (acronym) {
                        paragraphChildren.push(
                            new TextRun({
                                text: ` (${acronym})`,
                                font: termFont,
                                size: termSize,
                                rightToLeft: isAr,
                            })
                        );
                    }
                }

                // 4. SoCalled
                if (langSettings.fields.socalled) {
                    const soCalled = term[`${lang}SOCALLED` as keyof Term] as string;
                    if (soCalled) {
                        // PHP Logic:
                        // " Also called " (Italic) + Term (Normal) + ", "
                        let prefix = "";
                        let separator = isAr ? "، " : ", ";
                        if (lang === 'ENGLISH') prefix = " Also called ";
                        else if (lang === 'FRENCH') prefix = " Aussi ";
                        else prefix = " أيضا ";

                        const labelFontAr = '(A) Arslan Wessam B'; // From PHP logs

                        paragraphChildren.push(
                            new TextRun({
                                text: prefix,
                                italics: !isAr,
                                font: isAr ? labelFontAr : 'Calibri', // CrossRef style
                                size: isAr ? 28 : 20,
                                rightToLeft: isAr,
                            }),
                            new TextRun({
                                text: soCalled + separator,
                                font: defFont,
                                size: defSize,
                                rightToLeft: isAr,
                            })
                        );
                    }
                }

                // 5. Synonym Processing
                // Case A: This term IS a synonym (Points to a main term)
                // USER REQUIREMENT: Only for the main language display "Y see X"
                if (term.SYNONYMOF && term.synonyms && term.synonyms.length > 0) {
                    const mainTerm = term.synonyms.find(s => s.TERMID === term.SYNONYMOF);

                    if (mainTerm) {
                        if (lang === orderLanguage) {
                            const labelFontAr = '(A) Arslan Wessam B';
                            let prefix = "";
                            if (lang === 'ENGLISH') prefix = " See ";
                            else if (lang === 'FRENCH') prefix = " Voir ";
                            else prefix = " انظر ";

                            paragraphChildren.push(
                                new TextRun({
                                    text: prefix,
                                    italics: !isAr,
                                    font: isAr ? labelFontAr : undefined,
                                    size: isAr ? 28 : 20,
                                    rightToLeft: isAr,
                                }),
                                new TextRun({
                                    text: (mainTerm[lang] || '') + ". ",
                                    font: defFont,
                                    size: defSize,
                                    rightToLeft: isAr,
                                })
                            );
                        }

                        // For secondary languages, current code in part 1 & 2 already added Name/NBR.
                        // We just finish this paragraph and stop further processing for this term in this language.
                        if (paragraphChildren.length > 0) {
                            contentChildren.push(
                                new Paragraph({
                                    alignment: AlignmentType.BOTH,
                                    bidirectional: isAr,
                                    spacing: { before: isAr ? 0 : 40 },
                                    children: paragraphChildren,
                                })
                            );
                        }
                        continue; // Skip Definition, CrossRefs, etc.
                    }
                }

                // Case B: Main Term (Might have synonyms pointing to it)
                // 6. Definition Text
                if (langSettings.fields.definition) {
                    const def = term[`${lang}DEFINITION` as keyof Term] as string;
                    if (def) {
                        const cleanDef = def.replace(/<br\s*\/?>/gi, '\n');
                        paragraphChildren.push(
                            new TextRun({
                                text: " " + cleanDef + " ",
                                font: defFont,
                                size: defSize,
                                rightToLeft: isAr,
                            })
                        );
                    } else {
                        paragraphChildren.push(new TextRun({ text: " " }));
                    }

                    // 7. Cross References

                    // Synonyms (Terms that point TO this term)
                    if (langSettings.fields.synonymOf && term.synonyms?.length) {
                        // Filter out the term itself
                        const synonyms = term.synonyms.filter(s => s.TERMID !== term.TERMID);

                        if (synonyms.length > 0) {
                            let lbl = "";
                            // User request: "Synonym of: "
                            // PHP passes "Synonym of " (space at end? or ": "?)
                            // PHP Line 541: "Synonym of "
                            // User Request: "Synonym of: "
                            // I will add the colon if not present in PHP string, or stick to PHP string?
                            // User said "display: Synonym of: Y".
                            // I'll format as "Synonym of: "
                            if (lang === 'ENGLISH') lbl = "Synonym of: ";
                            else if (lang === 'FRENCH') lbl = "Synonyme de: ";
                            else lbl = "مرادف: ";

                            crossReferencePrint(paragraphChildren, synonyms, lbl, lang);
                        }
                    }

                    // Super Topic
                    if (langSettings.fields.superTopicOf && term.subTopicOf?.length) { // subTopicOf contains PARENTS (Super Topics)
                        let lbl = "";
                        if (lang === 'ENGLISH') lbl = "Super topic of "; // PHP string
                        else if (lang === 'FRENCH') lbl = "Domaine supérieur de ";
                        else lbl = "أصل ";
                        crossReferencePrint(paragraphChildren, term.subTopicOf, lbl, lang);
                    }

                    // Sub Topic
                    if (langSettings.fields.subTopicOf && term.superTopicOf?.length) { // superTopicOf contains CHILDREN (Sub Topics)
                        let lbl = "";
                        if (lang === 'ENGLISH') lbl = "Sub topic of ";
                        else if (lang === 'FRENCH') lbl = "Sous-domaine de ";
                        else lbl = "فرع من ";
                        crossReferencePrint(paragraphChildren, term.superTopicOf, lbl, lang);
                    }

                    // See Also
                    if (langSettings.fields.seeAlso && term.seeAlso?.length) {
                        let lbl = "";
                        if (lang === 'ENGLISH') lbl = "See also ";
                        else if (lang === 'FRENCH') lbl = "Voir aussi ";
                        else lbl = "انظر أيضا ";
                        crossReferencePrint(paragraphChildren, term.seeAlso, lbl, lang);
                    }

                    // Compare To
                    if (langSettings.fields.compareTo && term.compareTo?.length) {
                        let lbl = "";
                        if (lang === 'ENGLISH') lbl = "Compare to ";
                        else if (lang === 'FRENCH') lbl = "Comparer avec ";
                        else lbl = "قارن مع ";
                        crossReferencePrint(paragraphChildren, term.compareTo, lbl, lang);
                    }
                }

                // 8. Attachments (Images)
                // PHP: Only displayed if definition is ON.
                if (langSettings.fields.attachments && term.attachments?.length) {
                    // Finalize text paragraph before images
                    if (paragraphChildren.length > 0) {
                        contentChildren.push(
                            new Paragraph({
                                alignment: AlignmentType.BOTH,
                                bidirectional: isAr,
                                spacing: { before: isAr ? 0 : 40 },
                                children: paragraphChildren,
                            })
                        );
                        paragraphChildren = [];
                    }

                    for (const att of term.attachments) {
                        let link = att.ENGLISHLINK;
                        if (lang === 'FRENCH' && att.FRENCHLINK) link = att.FRENCHLINK;
                        if (lang === 'ARABIC' && att.ARABICLINK) link = att.ARABICLINK;

                        if (!link) continue;
                        if (!/\.(jpg|jpeg|png|gif|bmp)$/i.test(link)) continue;

                        const imgData = imageBuffers.get(link);
                        if (imgData && imgData.buffer) {
                            // New line before image
                            paragraphChildren.push(new TextRun({ text: "\n", font: defFont, size: defSize }));

                            // Keep proportionality: ratio = original height / original width
                            const ratio = imgData.width > 0 ? imgData.height / imgData.width : 0.75;
                            const targetWidth = att.WIDTH;
                            const targetHeight = targetWidth * ratio;

                            contentChildren.push(
                                new Paragraph({
                                    alignment: AlignmentType.CENTER,
                                    children: [
                                        new ImageRun({
                                            data: imgData.buffer,
                                            type: "png",
                                            transformation: {
                                                width: targetWidth,
                                                height: targetHeight,
                                            },
                                        })
                                    ],
                                    spacing: { before: 120, after: 120 }
                                })
                            );

                            // Title
                            let title = att.ENGLISHTITLE;
                            if (lang === 'FRENCH') title = att.FRENCHTITLE;
                            if (lang === 'ARABIC') title = att.ARABICTITLE;

                            if (title) {
                                contentChildren.push(
                                    new Paragraph({
                                        alignment: AlignmentType.CENTER,
                                        children: [
                                            new TextRun({
                                                text: title,
                                                font: defFont,
                                                size: defSize,
                                                rightToLeft: isAr,
                                            })
                                        ],
                                        spacing: { before: 40, after: 120 }
                                    })
                                );
                            }
                        }
                    }
                }

                if (paragraphChildren.length > 0) {
                    contentChildren.push(
                        new Paragraph({
                            alignment: isAr ? AlignmentType.BOTH : AlignmentType.BOTH,
                            bidirectional: isAr,
                            spacing: { before: isAr ? 0 : 40 },
                            children: paragraphChildren,
                        })
                    );
                }
            }
        }

        // Thumb Index and Headers Logic
        const thumbHeight = 400; // 30pt * 20
        const thumbWidth = 900;  // 45pt * 20
        const pageHeightPt = 28.35; // 1cm in points

        // PHP Logic: $topPosition = $pos * 28.35 + 4;
        const topPosition = Math.round((pos * pageHeightPt + 4) * 20);

        // PHP Logic Odd: 21 * 28.35 - $textBoxWidth + 10.5
        const leftPositionOdd = Math.round((21 * 28.35 * 20) - thumbWidth + (10.5 * 20));

        // PHP Logic Even: -0.4 * 28.35
        const leftPositionEven = Math.round(-0.4 * 28.35 * 20);

        const currentColorHex = THUMB_INDEX_COLORS[(pos - 1) % THUMB_INDEX_COLORS.length];

        pos++;
        if (pos === 28) {
            pos = 1;
        }

        // Thumb Box Paragraph (Odd)
        const thumbBoxOdd = new Paragraph({
            frame: {
                type: 'absolute',
                position: {
                    x: leftPositionOdd,
                    y: topPosition,
                },
                width: thumbWidth,
                height: thumbHeight,
                anchor: {
                    horizontal: FrameAnchorType.PAGE,
                    vertical: FrameAnchorType.PAGE,
                },
            },
            shading: {
                type: ShadingType.CLEAR,
                fill: currentColorHex,
            },
            children: [
                new TextRun({
                    text: letter, // PHP adds space " " before letter, but alignment handles it? PHP uses " "
                    bold: true,
                    size: 28,
                    font: 'Arial Black',
                }),
            ],
            alignment: AlignmentType.LEFT, // PHP uses LEFT for Odd box content
            indent: { left: 100 }, // Simulate padding? PHP uses table cell 
        });

        // Thumb Box Paragraph (Even)
        const thumbBoxEven = new Paragraph({
            frame: {
                type: 'absolute',
                position: {
                    x: leftPositionEven,
                    y: topPosition,
                },
                width: thumbWidth,
                height: thumbHeight,
                anchor: {
                    horizontal: FrameAnchorType.PAGE,
                    vertical: FrameAnchorType.PAGE,
                },
            },
            shading: {
                type: ShadingType.CLEAR,
                fill: currentColorHex,
            },
            children: [
                new TextRun({
                    text: letter, // PHP adds "   "
                    bold: true,
                    size: 28,
                    font: 'Arial Black',
                }),
            ],
            alignment: AlignmentType.CENTER, // PHP uses CENTER for Even box content
        });

        const headerOdd = new Header({
            children: [
                new Paragraph({
                    children: [
                        new TextRun({
                            text: letter,
                            font: 'Arial Black',
                            bold: true,
                            size: 28,
                            color: '000000',
                        }),
                    ],
                    alignment: AlignmentType.RIGHT,
                }),
                thumbBoxOdd, // Add floating box
            ],
        });

        const headerEven = new Header({
            children: [
                new Paragraph({
                    children: [
                        new TextRun({
                            text: letter,
                            font: 'Arial Black',
                            bold: true,
                            size: 28,
                        }),
                    ],
                    alignment: AlignmentType.LEFT,
                }),
                thumbBoxEven, // Add floating box
            ],
        });

        sections.push({
            properties: {
                type: SectionType.NEXT_PAGE,
                biDi: isRtlOrder,
                column: { count: 2, space: 200 },
                page: {
                    margin: {
                        top: convertMillimetersToTwip(12.7),
                        bottom: convertMillimetersToTwip(12.7),
                        left: convertMillimetersToTwip(20),
                        right: convertMillimetersToTwip(12.7),
                        mirrorMargins: true,
                    } as any,
                },
                // Removed titlePage: true to allow headers on first page of section
            },
            headers: { default: headerOdd, even: headerEven },
            footers: {
                default: new Footer({
                    children: [
                        new Paragraph({
                            children: [new TextRun({ children: [PageNumber.CURRENT], font: 'Calibri', size: 22 })],
                            alignment: AlignmentType.CENTER,
                        }),
                    ],
                }),
                even: new Footer({
                    children: [
                        new Paragraph({
                            children: [new TextRun({ children: [PageNumber.CURRENT], font: 'Calibri', size: 22 })],
                            alignment: AlignmentType.CENTER,
                        }),
                    ],
                }),
            },
            children: contentChildren,
        });
    }

    // --- Appendixes (New) ---
    if (config.appendixes && config.appendixes.length > 0) {
        config.appendixes.forEach((app, index) => {
            const appendixNbr = index + 1;
            const lang = orderLanguage;
            const appendixLabel = lang === 'ENGLISH' ? "Appendix " : lang === 'FRENCH' ? "Annexe " : "ملحق ";
            const appendixTitle = (app as any)[lang === 'ENGLISH' ? 'ENGLISHAPPENDIX' : lang === 'FRENCH' ? 'FRENCHAPPENDIX' : 'ARABICAPPENDIX'] || "";

            const appHeader = new Header({
                children: [
                    new Paragraph({
                        children: [
                            new TextRun({
                                text: `${appendixLabel}${appendixNbr} ${appendixTitle}`,
                                font: 'Calibri',
                                size: 24,
                                bold: true,
                            }),
                        ],
                        alignment: AlignmentType.CENTER,
                    }),
                ],
            });

            const appChildren: any[] = [];

            // Add Title 
            appChildren.push(new Paragraph({
                heading: HeadingLevel.HEADING_1,
                alignment: AlignmentType.CENTER,
                children: [
                    new TextRun({
                        text: `${appendixLabel}${appendixNbr} ${appendixTitle}`,
                        bold: true,
                        size: 32,
                        font: 'Calibri',
                    }),
                ],
                spacing: { before: 400, after: 400 },
            }));

            // Appendix Content Table
            const tableRows: TableRow[] = [];

            const onlyOneLang = [1, 2, 4, 5, 7].includes(app.APPENDIXID);
            const showIllustrations = [4, 7].includes(app.APPENDIXID);
            const showFlags = app.APPENDIXID === 3;

            app.terms?.forEach(term => {
                // For Appendix 6, only include the first column (term name), skip all others
                if (app.APPENDIXID === 6) {
                    const isArOrder = orderLanguage === 'ARABIC';
                    const cells = [
                        new TableCell({
                            width: { size: 100, type: WidthType.PERCENTAGE },
                            children: [
                                new Paragraph({
                                    alignment: AlignmentType.CENTER,
                                    bidirectional: isArOrder,
                                    children: [
                                        new TextRun({
                                            text: term[orderLanguage] || '',
                                            bold: true,
                                            font: isArOrder ? 'Arabic Typesetting' : 'Calibri',
                                            size: isArOrder ? 32 : 24,
                                        })
                                    ],
                                })
                            ],
                            verticalAlign: VerticalAlign.CENTER,
                        })
                    ];
                    tableRows.push(new TableRow({ children: cells }));
                    return;
                }

                // ...existing code for other appendixes...
                const cells: TableCell[] = [];
                const isArOrder = orderLanguage === 'ARABIC';

                // Column 1: Term Name
                cells.push(new TableCell({
                    width: { size: 20, type: WidthType.PERCENTAGE },
                    children: [
                        new Paragraph({
                            alignment: AlignmentType.CENTER,
                            bidirectional: isArOrder,
                            children: [
                                new TextRun({
                                    text: term[orderLanguage] || '',
                                    bold: true,
                                    font: isArOrder ? 'Arabic Typesetting' : 'Calibri',
                                    size: isArOrder ? 32 : 24,
                                })
                            ],
                        })
                    ],
                    verticalAlign: VerticalAlign.CENTER,
                }));

                // Optional Flag Column (Appendix 3 & 4)
                if (showFlags || app.APPENDIXID === 4) {
                    const flagLink = `flags/${term.ENGLISH?.substring(1).toLowerCase()}.png`;
                    const imgData = imageBuffers.get(flagLink);
                    cells.push(new TableCell({
                        width: { size: 10, type: WidthType.PERCENTAGE },
                        children: imgData ? [
                            new Paragraph({
                                alignment: AlignmentType.CENTER,
                                children: [
                                    new ImageRun({
                                        data: imgData.buffer,
                                        type: 'png',
                                        transformation: {
                                            width: 30,
                                            height: imgData.width > 0 ? (30 * imgData.height) / imgData.width : 20
                                        }
                                    })
                                ]
                            })
                        ] : [],
                        verticalAlign: VerticalAlign.CENTER,
                    }));
                }

                const languagesToRender = onlyOneLang
                    ? [orderLanguage]
                    : (['ENGLISH', 'FRENCH', 'ARABIC'] as Language[]).filter(l => displaySettings.languages[l].visible);

                // For appendixes with multiple languages, put each language's definition in its own cell
                if (!onlyOneLang) {
                    languagesToRender.forEach(l => {
                        const def = term[`${l}DEFINITION` as keyof Term] as string;
                        cells.push(new TableCell({
                            width: { size: showIllustrations ? 20 : 30, type: WidthType.PERCENTAGE },
                            children: def ? [
                                new Paragraph({
                                    alignment: AlignmentType.BOTH,
                                    bidirectional: l === 'ARABIC',
                                    children: [
                                        new TextRun({
                                            text: def.replace(/<br \/>/g, '\n'),
                                            font: l === 'ARABIC' ? 'Arabic Typesetting' : 'Calibri',
                                            size: l === 'ARABIC' ? 28 : 22,
                                        })
                                    ],
                                    spacing: { after: 120 }
                                })
                            ] : [],
                            verticalAlign: VerticalAlign.CENTER,
                        }));
                    });
                } else {
                    // Single language: keep current logic (all definitions in one cell)
                    const def = term[`${orderLanguage}DEFINITION` as keyof Term] as string;
                    cells.push(new TableCell({
                        width: { size: showIllustrations ? 50 : 80, type: WidthType.PERCENTAGE },
                        children: def ? [
                            new Paragraph({
                                alignment: AlignmentType.BOTH,
                                bidirectional: orderLanguage === 'ARABIC',
                                children: [
                                    new TextRun({
                                        text: def.replace(/<br \/>/g, '\n'),
                                        font: orderLanguage === 'ARABIC' ? 'Arabic Typesetting' : 'Calibri',
                                        size: orderLanguage === 'ARABIC' ? 28 : 22,
                                    })
                                ],
                                spacing: { after: 120 }
                            })
                        ] : [],
                        verticalAlign: VerticalAlign.CENTER,
                    }));
                }

                // Optional Column 3: Illustrations
                if (showIllustrations) {
                    const illParagraphs: Paragraph[] = [];
                    (term as any).attachments?.forEach((att: any) => {
                        const link = att.ENGLISHLINK || att.FRENCHLINK || att.ARABICLINK;
                        const imgData = imageBuffers.get(link);
                        if (imgData) {
                            illParagraphs.push(new Paragraph({
                                alignment: AlignmentType.CENTER,
                                children: [
                                    new ImageRun({
                                        data: imgData.buffer,
                                        type: 'png',
                                        transformation: {
                                            width: att.WIDTH,
                                            height: imgData.width > 0 ? (att.WIDTH * imgData.height) / imgData.width : att.WIDTH * 0.75
                                        }
                                    })
                                ]
                            }));
                        }
                    });

                    cells.push(new TableCell({
                        width: { size: 30, type: WidthType.PERCENTAGE },
                        children: illParagraphs,
                        verticalAlign: VerticalAlign.CENTER,
                    }));
                }

                tableRows.push(new TableRow({ children: cells }));
            });

            if (tableRows.length > 0) {
                appChildren.push(new Table({
                    width: { size: 100, type: WidthType.PERCENTAGE },
                    rows: tableRows,
                    alignment: AlignmentType.CENTER,
                    borders: {
                        top: { style: 'none', size: 0, color: 'auto' },
                        bottom: { style: 'single', size: 4, color: '000000' },
                        left: { style: 'none', size: 0, color: 'auto' },
                        right: { style: 'none', size: 0, color: 'auto' },
                        insideHorizontal: { style: 'none', size: 0, color: 'auto' },
                        insideVertical: { style: 'none', size: 0, color: 'auto' },
                    } as any,
                }));
            }

            sections.push({
                properties: {
                    type: SectionType.NEXT_PAGE,
                    biDi: isRtlOrder,
                    page: {
                        margin: {
                            top: convertMillimetersToTwip(12.7),
                            bottom: convertMillimetersToTwip(12.7),
                            left: convertMillimetersToTwip(20),
                            right: convertMillimetersToTwip(12.7),
                            mirrorMargins: true,
                        } as any,
                    },
                },
                headers: { default: appHeader, even: appHeader },
                footers: {
                    default: new Footer({
                        children: [
                            new Paragraph({
                                children: [new TextRun({ children: [PageNumber.CURRENT], font: 'Calibri', size: 22 })],
                                alignment: AlignmentType.CENTER,
                            }),
                        ],
                    }),
                },
                children: appChildren,
            });
        });
    }

    return new Document({
        styles: {
            paragraphStyles: [
                {
                    id: 'Normal',
                    name: 'Normal',
                    run: { font: 'Times New Roman', size: 20 },
                    paragraph: { spacing: { before: 0, after: 0, line: 240 } },
                },
            ],
        },
        sections,
    });
}

// Tabular format update... (PHP didn't seem to have cross references in Table mode, verified in ExportWord.php line 379-531: Checks for ACRONYM and SOCALLED, but no cross references.)
// So createTabularDocument can remain mostly same, just update filtering logic if needed.

// Main export function
export async function exportToWord(config: ExportConfig): Promise<void> {
    const useDictionaryFormat = shouldUseDictionaryFormat(config.displaySettings);

    // Pre-fetch images if dictionary mode OR if we have appendixes (which may contain images)
    const imageBuffers = new Map<string, ImageInfo>();
    if (useDictionaryFormat || (config.appendixes && config.appendixes.length > 0)) {
        // Collect all distinct links
        const links = new Set<string>();

        // From main terms
        config.terms.forEach(t => {
            t.attachments?.forEach(a => {
                if (a.ENGLISHLINK) links.add(a.ENGLISHLINK);
                if (a.FRENCHLINK) links.add(a.FRENCHLINK);
                if (a.ARABICLINK) links.add(a.ARABICLINK);
            });
        });

        // From appendix terms
        config.appendixes?.forEach(app => {
            const hasFlags = [3, 4].includes(app.APPENDIXID);
            app.terms?.forEach(t => {
                if (hasFlags && t.ENGLISH) {
                    links.add(`flags/${t.ENGLISH.substring(1).toLowerCase()}.png`);
                }

                (t as any).attachments?.forEach((a: any) => {
                    if (a.ENGLISHLINK) links.add(a.ENGLISHLINK);
                    if (a.FRENCHLINK) links.add(a.FRENCHLINK);
                    if (a.ARABICLINK) links.add(a.ARABICLINK);
                });
            });
        });

        // Fetch all images in parallel
        const downloadPromises = Array.from(links).map(async (filename) => {
            try {
                // Try fetching from public/files directory (Vite serves public/ at root)
                const response = await fetch(`/files/${filename}`);
                if (response.ok) {
                    const buffer = await response.arrayBuffer();
                    const blob = new Blob([buffer]);
                    const dims = await getImageDimensions(blob);
                    imageBuffers.set(filename, { buffer, ...dims });
                } else {
                    console.warn(`Failed to fetch image: ${filename}`);
                }
            } catch (err) {
                console.error(`Error fetching image ${filename}:`, err);
            }
        });

        await Promise.all(downloadPromises);
    }

    const doc = useDictionaryFormat
        ? createDictionaryDocument(config, imageBuffers)
        : createTabularDocument(config, imageBuffers);

    const blob = await Packer.toBlob(doc);
    const filename = useDictionaryFormat ? 'Dictionary.docx' : 'Glossary.docx';
    saveAs(blob, filename);
}

// ... createTabularDocument needs update signature ...
function createTabularDocument(config: ExportConfig, imageBuffers: Map<string, ImageInfo>): Document {
    const { terms, displaySettings, orderLanguage } = config;
    const groups = groupTermsByLetter(terms, orderLanguage);

    const sections: any[] = [];
    const isRtlOrder = orderLanguage === 'ARABIC';

    // --- Title Page ---
    const titleSection = {
        properties: {
            type: SectionType.NEXT_PAGE,
            biDi: isRtlOrder,
            page: {
                margin: {
                    top: convertMillimetersToTwip(12.7),
                    bottom: convertMillimetersToTwip(12.7),
                    left: convertMillimetersToTwip(20),
                    right: convertMillimetersToTwip(12.7),
                    mirrorMargins: true,
                },
            },
        },
        children: [
            new Paragraph({ children: [], spacing: { before: 4000 } }),
            new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                    new TextRun({
                        text: generateExportTitle(config),
                        bold: true,
                        size: 96,
                        font: 'Impact',
                    }),
                ],
                spacing: { before: 360 },
            }),
            new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                    new TextRun({
                        text: getLanguagesSubtitle(displaySettings, orderLanguage),
                        bold: true,
                        size: 48,
                        font: 'Cooper Black',
                    }),
                ],
                spacing: { after: 240 },
            }),
            new Paragraph({ children: [new PageBreak()] }),
            new TableOfContents('Table of Contents', {
                hyperlink: true,
                headingStyleRange: '1-1',
            }),
        ],
    };
    sections.push(titleSection);

    const visibleLanguages: Language[] = [];
    if (orderLanguage === 'ENGLISH') {
        visibleLanguages.push('ENGLISH');
        if (displaySettings.languages.FRENCH.visible) visibleLanguages.push('FRENCH');
        if (displaySettings.languages.ARABIC.visible) visibleLanguages.push('ARABIC');
    } else if (orderLanguage === 'FRENCH') {
        visibleLanguages.push('FRENCH');
        if (displaySettings.languages.ENGLISH.visible) visibleLanguages.push('ENGLISH');
        if (displaySettings.languages.ARABIC.visible) visibleLanguages.push('ARABIC');
    } else {
        visibleLanguages.push('ARABIC');
        if (displaySettings.languages.ENGLISH.visible) visibleLanguages.push('ENGLISH');
        if (displaySettings.languages.FRENCH.visible) visibleLanguages.push('FRENCH');
    }

    const columnWidth = Math.floor(100 / visibleLanguages.length);

    const langLabels: Record<Language, { label: string; font: string; size: number; rtl: boolean }> = {
        ENGLISH: { label: orderLanguage === 'ARABIC' ? 'إنجليزي' : (orderLanguage === 'FRENCH' ? 'Anglais' : 'English'), font: 'Calibri', size: 22, rtl: false },
        FRENCH: { label: orderLanguage === 'ARABIC' ? 'فرنسي' : (orderLanguage === 'FRENCH' ? 'Français' : 'French'), font: 'Calibri', size: 22, rtl: false },
        ARABIC: { label: orderLanguage === 'ARABIC' ? 'عربي' : 'Arabe', font: 'Arabic Typesetting', size: 32, rtl: true },
    };

    let pos = 1;

    for (const [letter, letterTerms] of groups) {
        const contentChildren: (Paragraph | Table)[] = [];

        // Header Letter
        contentChildren.push(
            new Paragraph({
                heading: HeadingLevel.HEADING_1,
                alignment: AlignmentType.CENTER,
                spacing: { before: 400, after: 200 },
                children: [
                    new TextRun({
                        text: letter,
                        bold: true,
                        size: 100,
                        font: isRtlOrder ? 'Arabic Typesetting' : 'Arial Black',
                    }),
                ],
            })
        );

        const headerCells = visibleLanguages.map((lang) => {
            const info = langLabels[lang];
            return new TableCell({
                shading: { type: ShadingType.SOLID, color: 'D3D3D3' },
                width: { size: columnWidth, type: WidthType.PERCENTAGE },
                children: [
                    new Paragraph({
                        alignment: AlignmentType.CENTER,
                        bidirectional: info.rtl,
                        children: [
                            new TextRun({
                                text: info.label,
                                bold: true,
                                size: info.size,
                                font: info.font,
                                rightToLeft: info.rtl,
                            }),
                        ],
                    }),
                ],
            });
        });

        const tableRows: TableRow[] = [
            new TableRow({
                tableHeader: true,
                children: headerCells,
            }),
        ];

        for (const term of letterTerms) {
            const cells = visibleLanguages.map((lang) => {
                const langSettings = displaySettings.languages[lang];
                let text = buildTermText(term, lang, langSettings.fields);
                let isAr = lang === 'ARABIC';
                let forceLtr = false;
                let font = isAr ? 'Arabic Typesetting' : 'Calibri';
                let alignment = AlignmentType.LEFT;
                let bidirectional = isAr;
                let rightToLeft = isAr;
                const size = isAr ? 32 : 22;

                // Synonym handling for tabular
                if (term.SYNONYMOF && term.synonyms?.length) {
                    const mainTerm = term.synonyms.find(s => s.TERMID === term.SYNONYMOF);
                    if (mainTerm && lang === orderLanguage) {
                        const seeText = lang === 'ENGLISH' ? 'see' : (lang === 'FRENCH' ? 'voir' : 'انظر');
                        const mainTermName = mainTerm[lang] || '';
                        const mainTermDefNbr = (mainTerm[`${lang}DEFINITIONNBR` as keyof RelatedTerm] as number) || 0;
                        const mainTermText = mainTermDefNbr > 0 ? `${mainTermName} ${mainTermDefNbr}` : mainTermName;
                        text += ` ${seeText} ${mainTermText}`;
                    }
                }

                // Force LTR for Latin-only text in Arabic field
                if (lang === 'ARABIC' && text && /^[A-Za-z0-9 .,'"()\-\/]+$/.test(text)) {
                    forceLtr = true;
                    font = 'Calibri';
                    alignment = AlignmentType.LEFT;
                    bidirectional = false;
                    rightToLeft = false;
                }

                // If forceLtr, wrap in LTR marks and use a separate run
                let children;
                if (forceLtr) {
                    const lrm = '\u200E';
                    children = [
                        new TextRun({
                            text: lrm + (text || '') + lrm,
                            size: size,
                            font: font,
                            rightToLeft: false,
                        })
                    ];
                } else {
                    children = [
                        new TextRun({
                            text: text || '',
                            size: size,
                            font: font,
                            rightToLeft: rightToLeft,
                        })
                    ];
                }

                return new TableCell({
                    width: { size: columnWidth, type: WidthType.PERCENTAGE },
                    children: [
                        new Paragraph({
                            alignment,
                            bidirectional,
                            spacing: { before: 40, after: 0 },
                            children,
                        }),
                    ],
                });
            });

            tableRows.push(new TableRow({ children: cells }));
        }

        contentChildren.push(
            new Table({
                width: { size: 100, type: WidthType.PERCENTAGE },
                rows: tableRows,
                borders: {
                    top: { style: 'none', size: 0, color: 'auto' },
                    bottom: { style: 'none', size: 0, color: 'auto' },
                    left: { style: 'none', size: 0, color: 'auto' },
                    right: { style: 'none', size: 0, color: 'auto' },
                    insideHorizontal: { style: 'none', size: 0, color: 'auto' },
                    insideVertical: { style: 'none', size: 0, color: 'auto' },
                } as any,
            })
        );

        // Thumb Index Logic
        const thumbHeight = 600;
        const thumbWidth = 900;
        const pageHeightPt = 28.35;
        const topPosition = Math.round((pos * pageHeightPt + 4) * 20);
        const leftPositionOdd = Math.round((21 * 28.35 * 20) - thumbWidth + (10.5 * 20));
        const leftPositionEven = Math.round(-0.4 * 28.35 * 20);
        const currentColorHex = THUMB_INDEX_COLORS[(pos - 1) % THUMB_INDEX_COLORS.length];

        pos++;
        if (pos === 28) pos = 1;

        const thumbBoxOdd = new Paragraph({
            frame: {
                type: 'absolute',
                position: { x: leftPositionOdd, y: topPosition },
                width: thumbWidth,
                height: thumbHeight,
                anchor: { horizontal: FrameAnchorType.PAGE, vertical: FrameAnchorType.PAGE },
            },
            shading: { type: ShadingType.CLEAR, fill: currentColorHex },
            children: [new TextRun({ text: letter, bold: true, size: 28, font: 'Arial Black' })],
            alignment: AlignmentType.LEFT,
            indent: { left: 100 },
        });

        const thumbBoxEven = new Paragraph({
            frame: {
                type: 'absolute',
                position: { x: leftPositionEven, y: topPosition },
                width: thumbWidth,
                height: thumbHeight,
                anchor: { horizontal: FrameAnchorType.PAGE, vertical: FrameAnchorType.PAGE },
            },
            shading: { type: ShadingType.CLEAR, fill: currentColorHex },
            children: [new TextRun({ text: letter, bold: true, size: 28, font: 'Arial Black' })],
            alignment: AlignmentType.CENTER,
        });

        const headerOdd = new Header({
            children: [
                new Paragraph({
                    children: [new TextRun({ text: letter, font: 'Arial Black', bold: true, size: 28, color: '000000' })],
                    alignment: AlignmentType.RIGHT,
                }),
                thumbBoxOdd,
            ],
        });

        const headerEven = new Header({
            children: [
                new Paragraph({
                    children: [new TextRun({ text: letter, font: 'Arial Black', bold: true, size: 28 })],
                    alignment: AlignmentType.LEFT,
                }),
                thumbBoxEven,
            ],
        });

        sections.push({
            properties: {
                type: SectionType.NEXT_PAGE,
                biDi: isRtlOrder,
                page: {
                    margin: {
                        top: convertMillimetersToTwip(12.7),
                        bottom: convertMillimetersToTwip(12.7),
                        left: convertMillimetersToTwip(20),
                        right: convertMillimetersToTwip(12.7),
                        mirrorMargins: true,
                    } as any,
                },
            },
            headers: { default: headerOdd, even: headerEven },
            footers: {
                default: new Footer({
                    children: [new Paragraph({ children: [new TextRun({ children: [PageNumber.CURRENT], font: 'Calibri', size: 22 })], alignment: AlignmentType.CENTER })],
                }),
                even: new Footer({
                    children: [new Paragraph({ children: [new TextRun({ children: [PageNumber.CURRENT], font: 'Calibri', size: 22 })], alignment: AlignmentType.CENTER })],
                }),
            },
            children: contentChildren,
        });
    }

    // --- Appendixes ---
    if (config.appendixes && config.appendixes.length > 0) {
        config.appendixes.forEach((app, index) => {
            const appendixNbr = index + 1;
            const lang = orderLanguage;
            const appendixLabel = lang === 'ENGLISH' ? "Appendix " : lang === 'FRENCH' ? "Annexe " : "ملحق ";
            const appendixTitle = (app as any)[lang === 'ENGLISH' ? 'ENGLISHAPPENDIX' : lang === 'FRENCH' ? 'FRENCHAPPENDIX' : 'ARABICAPPENDIX'] || "";

            const appHeader = new Header({
                children: [
                    new Paragraph({
                        children: [new TextRun({ text: `${appendixLabel}${appendixNbr} ${appendixTitle}`, font: 'Calibri', size: 24, bold: true })],
                        alignment: AlignmentType.CENTER,
                    }),
                ],
            });

            const appChildren: any[] = [];
            appChildren.push(new Paragraph({
                heading: HeadingLevel.HEADING_1,
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: `${appendixLabel}${appendixNbr} ${appendixTitle}`, bold: true, size: 32, font: 'Calibri' })],
                spacing: { before: 400, after: 400 },
            }));

            const tableRows: TableRow[] = [];
            const onlyOneLang = [1, 2, 4, 5, 7].includes(app.APPENDIXID);
            const showIllustrations = [4, 7].includes(app.APPENDIXID);
            const showFlags = app.APPENDIXID === 3;

            app.terms?.forEach(term => {
                const cells: TableCell[] = [];
                const isArOrder = orderLanguage === 'ARABIC';

                // Column 1: Term
                cells.push(new TableCell({
                    width: { size: showIllustrations ? 20 : 30, type: WidthType.PERCENTAGE },
                    children: [
                        new Paragraph({
                            alignment: AlignmentType.CENTER,
                            bidirectional: isArOrder,
                            children: [new TextRun({ text: term[orderLanguage] || '', bold: true, font: isArOrder ? 'Arabic Typesetting' : 'Calibri', size: isArOrder ? 32 : 24 })],
                        })
                    ],
                    verticalAlign: VerticalAlign.CENTER,
                }));

                if (showFlags || app.APPENDIXID === 4) {
                    const flagLink = `flags/${term.ENGLISH?.substring(1).toLowerCase()}.png`;
                    const flagImgData = imageBuffers.get(flagLink);
                    cells.push(new TableCell({
                        width: { size: 10, type: WidthType.PERCENTAGE },
                        children: flagImgData ? [
                            new Paragraph({
                                alignment: AlignmentType.CENTER,
                                children: [
                                    new ImageRun({
                                        data: flagImgData.buffer,
                                        type: 'png',
                                        transformation: {
                                            width: 30,
                                            height: (30 * flagImgData.height) / flagImgData.width,
                                        }
                                    })
                                ]
                            })
                        ] : [],
                        verticalAlign: VerticalAlign.CENTER,
                    }));
                }

                // Column 2: Definition(s)
                const defParagraphs: Paragraph[] = [];
                const languagesToRender = onlyOneLang
                    ? [orderLanguage]
                    : (['ENGLISH', 'FRENCH', 'ARABIC'] as Language[]).filter(l => displaySettings.languages[l].visible);

                languagesToRender.forEach(l => {
                    const def = term[`${l}DEFINITION` as keyof Term] as string;
                    if (def) {
                        defParagraphs.push(new Paragraph({
                            alignment: AlignmentType.BOTH,
                            bidirectional: l === 'ARABIC',
                            children: [
                                new TextRun({
                                    text: def.replace(/<br \/>/g, '\n'),
                                    font: l === 'ARABIC' ? 'Arabic Typesetting' : 'Calibri',
                                    size: l === 'ARABIC' ? 28 : 22,
                                })
                            ],
                            spacing: { after: 120 }
                        }));
                    }
                });

                cells.push(new TableCell({
                    width: { size: showIllustrations ? 50 : 80, type: WidthType.PERCENTAGE },
                    children: defParagraphs,
                }));

                // Optional Column 3: Illustrations
                if (showIllustrations) {
                    const illParagraphs: Paragraph[] = [];
                    (term as any).attachments?.forEach((att: any) => {
                        const link = att.ENGLISHLINK || att.FRENCHLINK || att.ARABICLINK;
                        const imgData = imageBuffers.get(link);
                        if (imgData) {
                            illParagraphs.push(new Paragraph({
                                alignment: AlignmentType.CENTER,
                                children: [
                                    new ImageRun({
                                        data: imgData.buffer,
                                        type: 'png',
                                        transformation: {
                                            width: att.WIDTH,
                                            height: imgData.width > 0 ? (att.WIDTH * imgData.height) / imgData.width : att.WIDTH * 0.75
                                        }
                                    })
                                ]
                            }));
                        }
                    });

                    cells.push(new TableCell({
                        width: { size: 30, type: WidthType.PERCENTAGE },
                        children: illParagraphs,
                        verticalAlign: VerticalAlign.CENTER,
                    }));
                }

                tableRows.push(new TableRow({ children: cells }));
            });

            if (tableRows.length > 0) {
                appChildren.push(new Table({
                    width: { size: 100, type: WidthType.PERCENTAGE },
                    rows: tableRows,
                    alignment: AlignmentType.CENTER,
                    borders: {
                        top: { style: 'none', size: 0, color: 'auto' },
                        bottom: { style: 'none', size: 0, color: 'auto' },
                        left: { style: 'none', size: 0, color: 'auto' },
                        right: { style: 'none', size: 0, color: 'auto' },
                        insideHorizontal: { style: 'none', size: 0, color: 'auto' },
                        insideVertical: { style: 'none', size: 0, color: 'auto' },
                    } as any,
                }));
            }

            sections.push({
                properties: {
                    type: SectionType.NEXT_PAGE,
                    biDi: isRtlOrder,
                    page: {
                        margin: {
                            top: convertMillimetersToTwip(12.7),
                            bottom: convertMillimetersToTwip(12.7),
                            left: convertMillimetersToTwip(20),
                            right: convertMillimetersToTwip(12.7),
                            mirrorMargins: true,
                        } as any,
                    },
                },
                headers: { default: appHeader, even: appHeader },
                footers: {
                    default: new Footer({
                        children: [
                            new Paragraph({
                                children: [new TextRun({ children: [PageNumber.CURRENT], font: 'Calibri', size: 22 })],
                                alignment: AlignmentType.CENTER,
                            }),
                        ],
                    }),
                },
                children: appChildren,
            });
        });
    }

    return new Document({
        styles: {
            paragraphStyles: [
                {
                    id: 'Normal',
                    name: 'Normal',
                    run: { font: 'Times New Roman', size: 20 },
                    paragraph: { spacing: { before: 0, after: 0, line: 240 } },
                },
            ],
        },
        sections,
    });
}

export default exportToWord;
