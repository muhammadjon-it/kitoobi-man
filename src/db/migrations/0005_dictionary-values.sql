-- First values, as in the design. The owner adds and renames the rest on the site.
INSERT INTO categories (name_tg, name_ru, name_en, textbook) VALUES
  ('Китоби дарсӣ', 'Учебник', 'Textbook', true),
  ('Адабиёт', 'Литература', 'Literature', false);
--> statement-breakpoint
INSERT INTO subjects (name_tg, name_ru, name_en) VALUES
  ('Математика', 'Математика', 'Mathematics'),
  ('Забони тоҷикӣ', 'Таджикский язык', 'Tajik language'),
  ('Мусиқӣ', 'Музыка', 'Music'),
  ('Санъат', 'Искусство', 'Art');
