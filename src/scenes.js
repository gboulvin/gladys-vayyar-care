// Scene actions (manifest `scene_actions`). A failing read throws: the scene
// logs it and continues. Never fire a scene event from here (it could loop).

export const SCENE_ACTIONS = {
  async refresh_sensors(gladys, { monitor, config }) {
    const sensors = await monitor.refresh(config);
    return {
      sensor_count: sensors.length,
      fall_active: sensors.some((s) => s.fall),
      offline_count: sensors.filter((s) => !s.online).length,
    };
  },
};
