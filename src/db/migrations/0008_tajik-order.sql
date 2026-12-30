-- The order of the Tajik alphabet. The ready-made one mixes ё with е and ӣ with и.
CREATE COLLATION tajik (
  provider = icu,
  locale = 'tg',
  rules = '&г<ғ<<<Ғ &е<ё<<<Ё &и<ӣ<<<Ӣ &к<қ<<<Қ &у<ӯ<<<Ӯ &х<ҳ<<<Ҳ &ч<ҷ<<<Ҷ'
);
