import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { CARE_STATUS_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { config, sensor, setup } from './helpers.js';

const widget = WIDGETS[CARE_STATUS_WIDGET];

test('the content is valid with sensors, with a fall, and with none', async () => {
  for (const sensors of [
    [sensor()],
    [sensor({ fall: true }), sensor({ id: 'b', online: false })],
    [],
  ]) {
    const { gladys, monitor } = setup(sensors);
    await monitor.refresh(config).catch(() => {});
    const content = await widget.get(gladys, { settings: {}, config, monitor });
    assert.deepEqual(validateWidgetContent(content), []);
  }
});

test('a fall is shown as danger', async () => {
  const { gladys, monitor } = setup([sensor({ fall: true })]);
  await monitor.refresh(config);
  const { components } = await widget.get(gladys, { config, monitor });
  assert.equal(components[0].items[0].color, 'danger');
});

test('the refresh button reads the cloud and answers a toast', async () => {
  const { gladys, monitor } = setup();
  const toast = await widget.action(gladys, { actionKey: 'refresh', params: {}, config, monitor });
  assert.ok(toast.en);
  assert.equal(monitor.sensors.length, 1);
});

test('an unknown widget action fails', async () => {
  const { gladys, monitor } = setup();
  await assert.rejects(widget.action(gladys, { actionKey: 'x', config, monitor }), /Unknown/);
});

test('refreshWidgets nudges every widget', () => {
  const { gladys } = setup();
  refreshWidgets(gladys);
  assert.deepEqual(gladys.fake.widgetRefreshes, Object.keys(WIDGETS));
});
