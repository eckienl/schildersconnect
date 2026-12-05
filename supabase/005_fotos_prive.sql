-- SchildersConnect 005: foto's van opdrachten in een afgesloten map.
-- De site toont foto's via tijdelijke links die na 1 uur verlopen. Een doorgestuurde of gevonden link werkt dan niet meer.
-- Draai dit pas nadat de nieuwe versie van de site live staat. Veilig om vaker te draaien.
update storage.buckets set public = false where id = 'job-photos';
select id, public from storage.buckets where id = 'job-photos';
