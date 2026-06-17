# Lumens OIP-D50C

Control a **Lumens OIP-D50C** AV-over-IP controller from Bitfocus Companion over TCP.

The OIP-D50C is a centralized controller for a Lumens OIP encoder/decoder system.
All of the actual AV routing, scenes and video-wall layouts are configured as
**macros** in the controller's web GUI. This module lets you trigger those macros
remotely.

## Configuration

| Field                 | Description                                                    |
| --------------------- | -------------------------------------------------------------- |
| Controller IP Address | The IP address of the OIP-D50C controller.                     |
| TCP Port              | The control port. Default is **23** (Telnet). Leave as 23 unless changed on the device. |

> Both Companion and the controller must be on the same network and able to reach
> each other.

## Actions

| Action                                  | Description                                                                 |
| --------------------------------------- | --------------------------------------------------------------------------- |
| Run Macro                               | Run a macro by ID (1–128). Sends `set macro <N> run`.                       |
| Run Macro (from variable / expression)  | Same as above, but the macro ID is taken from a variable/expression.        |
| Send Custom Command                     | Send a raw command string (a carriage return is appended automatically).    |

## Feedbacks

| Feedback                  | Description                                                                       |
| ------------------------- | -------------------------------------------------------------------------------- |
| Macro is the last one run | Lights a button when the controller last reported the given macro as run.         |
| Connection status         | Lights a button while the module is connected to the controller.                  |

## Variables

| Variable        | Description                                                  |
| --------------- | ------------------------------------------------------------ |
| `$(OIP-D50C:last_macro)` | The last macro ID the controller reported running.  |
| `$(OIP-D50C:connected)`  | `true` / `false` connection state.                  |

## Presets

The module ships with ready-made preset buttons for macros 1–16 (the documented
range) and a connection-status indicator. Drag them onto a page from the Presets
tab.

## Protocol notes

This module was built by reverse-engineering the official Lumens OIP-D50C Crestron
control module, since Lumens does not publish a TCP protocol document.

- Transport: TCP / Telnet, port 23.
- Command format: `set macro <N> run` followed by a carriage return (`\r`).
  Commands are not case-sensitive and are not executed until the carriage return
  is received.
- Macro range: 1–128 (the Crestron module maps all 128; the public help file only
  documents 1–16).
- Status reply: the controller emits `status : macro <N> run`, which this module
  parses to drive the `last_macro` variable and the "macro is last run" feedback.
