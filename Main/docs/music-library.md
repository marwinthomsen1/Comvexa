# Music library

The Audio panel has Music library and Project & tracks tabs, styled with the shared Comvexa surface/text/gradient variables. Search title, album, artist or category, preview one song at a time, and add a song directly to a single-page project's timeline. The music browser loads 12 results at a time and does not preload the full audio catalog. Source/license links are available for every song. Project duration remains 0.5–600 seconds; music is trimmed to the remaining timeline space. Existing source, clip, storage and export budgets apply.

## Rights provenance

The selected recordings are published by **HoliznaCC0** on Free Music Archive under **CC0 1.0 Universal**. Individual song pages were checked for their own title/rightsholder license block, rather than relying on a search label, artist name or a third-party mirror's blanket claim. The artist also describes the archive's CC0 dedication at https://holiznacc0.bandcamp.com/ . Each record contains the original song page, original audio URL, verification date, evidence-page SHA-256, original audio SHA-256 and shipped audio SHA-256. The recorded page evidence is in public/audio/music/provenance.json. CC0 text is in public/audio/CC0-1.0.txt.

CC0 permits copying, modification and redistribution, including commercial use, without required attribution. The catalog keeps voluntary artist/source credit. This records the publisher's declaration; it is not a guarantee against all third-party rights disputes or automated platform claims. No claim of exclusive Comvexa authorship is made.

## Files and playback

The shipped audio occupies approximately 865 MiB (400 M4A files); deployment must include this directory. Audio is self-hosted under public/audio/music and encoded as AAC in M4A at approximately 96 kbps from the original MP3s. Songs are distinct by original-file hash; tracks shorter than 10 seconds or longer than 10 minutes are excluded. This is a 400-song selection from one artist, not 400 different artists. Categories are editorial labels based on album names. The complete catalog metadata is src/lib/video/music-library.json.

Before inserting a track, the browser fetches only that local file, checks its byte count and SHA-256, decodes its metadata with the existing importer, and persists the media before updating the design. Library files are included in the site deployment; no third-party stream is needed during use. Project originals use the existing browser media store and portable media backup workflow. Audio waveform/beat matching, seamless looping and automatic song extension are not added by this change.

Automated checks verify all 400 assets and recorded hashes, unique source recordings, local paths, CC0 metadata, bounded/incomplete/tampered downloads and cancellation. The encoding process decodes source recordings; full listening and musicological review are not claimed.

Acceptance: all 222 Node tests pass, including hashes for every included audio file. Native Edge checks confirmed music search, preview playback, source/license disclosure, audio insertion and account-save confirmation on a disposable validation design.
