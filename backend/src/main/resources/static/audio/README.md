# Audio recordings

Drop .mp3 files in the matching language folder, e.g.:
  audio/twi/hello.mp3
  audio/twi/thank-you.mp3

Spring Boot serves everything under src/main/resources/static/ automatically —
no code changes needed. A file at audio/twi/hello.mp3 becomes reachable at:
  http://<your-ip>:4000/audio/twi/hello.mp3

After adding a file, link it to the matching word in the database:
  psql "postgresql://postgres:Win123@localhost:5432/multilingo" -c "
  UPDATE vocabulary SET audio_url = '/audio/twi/hello.mp3'
  WHERE word = 'Akwaaba';
  "

Naming convention: lowercase, spaces -> hyphens, no punctuation
  e.g. "Me da wo ase" -> me-da-wo-ase.mp3
