import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

const group = (label: string, items: string[]) => ({type: 'category' as const, label, collapsed: false, items});

const sidebars: SidebarsConfig = {
  user: [
    'index',
    group('開始使用', ['getting-started', 'tips', 'platforms']),
    group('學習', ['home', 'class-table', 'assignments', 'calendar', 'scores', 'course-evaluation']),
    group('校園', ['bulletins', 'mail', 'library', 'empty-classrooms', 'information-system', 'clubs']),
    group('朋友', ['class-table-sharing', 'pen-pals']),
    group('工具', ['widgets', 'live-activities', 'notifications', 'watch']),
    group('設定', ['tigersync', 'customization']),
  ],
  dev: [
    'dev/index',
    'dev/architecture',
    'dev/features',
    'dev/conventions',
    group('各 repo', [
      'dev/repos/tigerduck-app',
      'dev/repos/tigerduck-app-android',
      'dev/repos/tigerduck-backend',
      'dev/repos/tigerduck-web',
      'dev/repos/web-share',
      'dev/repos/app-translation',
      'dev/repos/name-abbr',
      'dev/repos/live-updates-compat',
      'dev/repos/announcement-classifier',
      'dev/repos/moodle-selfhost',
      'dev/repos/is-ntust-down',
    ]),
  ],
};

export default sidebars;
