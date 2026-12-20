# Erinnerungs-Server

Kleiner Cloudflare Worker, der zu den Check-in-Zeiten eine Push-Benachrichtigung ohne Inhalt schickt.
Er speichert pro Gerät nur die Push-Adresse, den Zeitplan (Uhrzeiten, Wochentage) und die Zeitzone.
Stresswerte, Auslöser und Notizen bekommt er nie.

Einrichten: In Cloudflare unter Workers & Pages das Repository importieren, Name `achtsam-push`,
Stammverzeichnis `push-server`. Der Cron-Trigger (jede Minute) und der Speicher (Durable Object) werden
über `wrangler.toml` automatisch angelegt. Es sind keine Geheimnisse nötig: der VAPID-Schlüssel wird beim
ersten Aufruf im Worker erzeugt und bleibt dort.
