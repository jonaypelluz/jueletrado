import { useEffect } from 'react';
import { loadDailyWordForLocale } from '@services/WordsService';
import { useWordsContext } from '@store/WordsContext';

const useDailyWord = (): void => {
    const { hydrated, locale, wordOfTheDay, setWordOfTheDay } = useWordsContext();

    useEffect(() => {
        if (!hydrated || wordOfTheDay) return;
        // A locale switch while loading: the old locale's word must not show under the new one.
        let cancelled = false;
        loadDailyWordForLocale(locale).then((word) => {
            if (word && !cancelled) setWordOfTheDay(word);
        });
        return () => {
            cancelled = true;
        };
    }, [hydrated, locale, wordOfTheDay, setWordOfTheDay]);
};

export default useDailyWord;
