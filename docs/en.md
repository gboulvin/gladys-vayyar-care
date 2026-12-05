# Vayyar Care

Camera-free fall detection with Vayyar Care radar sensors.

## Installation

In Gladys, open **Integrations**, then the external integrations store, search for **Vayyar Care** and click **Install**.

## Configuration

Open the **Configuration** tab and enter the email and password of your Vayyar Care account. The cloud API address and the refresh interval (one minute minimum) can stay as they are. Use **Test the connection** to check your credentials.

## Usage

Each sensor of the account becomes a device with a **fall alert**, a **presence** state and a **battery** level. The integration works through the Vayyar cloud only: no local connection is used.

## Scenes and dashboards

- Triggers: **Fall detected** (once per alert) and **Sensor offline**, filterable by sensor, with the room as a variable.
- Action: **Refresh the sensors**, which returns the sensor count, whether a fall alert is active and the offline count.
- Widget: **Care status** shows each sensor (fall, offline, all good) with a refresh button.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-vayyar-care/issues). This is not a medical device: never rely on it alone for a person's safety.
