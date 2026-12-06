# Directure ads — edit pipeline. Run `make help`.
PY      := .cache/venv/bin/python
ADS     ?= ad1 ad2
CLIPS   ?=
TMP     := .cache/render

.PHONY: help setup probe fetch transcribe footage edl render studio all

help:
	@echo "make setup                  one-time: venv, ffmpeg, whisper model, LUTs, sound kit, npm deps"
	@echo "make probe                  size/duration of every clip in the Drive folder (no full download)"
	@echo "make fetch CLIPS=IMG_0242   download specific clips from Drive"
	@echo "make transcribe             word-level transcripts -> data/transcripts.json"
	@echo "make footage                grade the clips the ads use -> remotion/public/footage"
	@echo "make edl                    cut dialogue + build timelines for ADS ($(ADS))"
	@echo "make render                 render + loudness-master ADS -> output/"
	@echo "make studio                 open Remotion Studio to preview and tweak"
	@echo "make all                    footage + edl + render"

setup:
	pipeline/setup.sh

probe:
	cd pipeline && ../$(PY) drive.py probe

fetch:
	cd pipeline && ../$(PY) drive.py get $(CLIPS)

transcribe:
	cd pipeline && ../$(PY) transcribe.py

footage:
	pipeline/prep_footage.sh

edl:
	@for ad in $(ADS); do (cd pipeline && ../$(PY) build_edl.py ../ads/$$ad.py) || exit 1; done

render:
	@mkdir -p $(TMP) output
	@for ad in $(ADS); do \
		id=$$(echo $$ad | sed 's/ad/Ad/'); \
		(cd remotion && npx remotion render src/index.ts $$id ../$(TMP)/$$ad.mov --codec=h264 --crf=16 --audio-codec=pcm-16 --log=error) || exit 1; \
		pipeline/master.sh $(TMP)/$$ad.mov output/Directure_$$id.mp4; \
		echo "-> output/Directure_$$id.mp4"; \
	done

studio:
	cd remotion && npx remotion studio

all: footage edl render
