# companion-module-lumens-oip-d50c

A [Bitfocus Companion](https://bitfocus.io/companion) module for controlling the
**Lumens OIP-D50C** AV-over-IP controller over TCP.

See [companion/HELP.md](companion/HELP.md) for usage, actions, feedbacks and
variables.

## What it does

The OIP-D50C controls a Lumens OIP encoder/decoder system. Routing, scenes and
video-wall layouts are stored as **macros** on the controller (configured via its
web GUI). This module triggers those macros over the network so you can drive your
AVoIP system from Companion buttons / Stream Deck.

## How it was built

Lumens does not publish a TCP/Telnet protocol document for the OIP-D50C. This
module was reverse-engineered from the official **Lumens OIP-D50C Crestron control
module** (`OIP-D50C_Crestron_Control_Module/`), which revealed the on-the-wire
protocol:

| Aspect          | Value                                              |
| --------------- | -------------------------------------------------- |
| Transport       | TCP / Telnet                                       |
| Default port    | 23                                                 |
| Command         | `set macro <N> run` + `\r` (N = 1–128)             |
| Terminator      | Carriage return (`\r`); case-insensitive          |
| Status reply    | `status : macro <N> run`                           |

## Development

```sh
# install dependencies
yarn         # or: npm install

# format
yarn format

# build a distributable package (.tgz) for Companion
yarn package
```

To load it into Companion for testing, point Companion's **Developer modules path**
(Settings → "Developer modules path") at this folder, or place the folder in
Companion's modules directory.

## License

MIT
