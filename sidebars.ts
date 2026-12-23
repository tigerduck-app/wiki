import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

const sidebars: SidebarsConfig = {
  user: [
    'index',
    {type: 'category', label: '學習', collapsed: false, items: ['class-table']},
    {type: 'category', label: '校園', collapsed: false, items: ['library']},
  ],
};

export default sidebars;
