/**
 * Interactive React wrappers wired to Artificer's pure keyboard state machines
 * (ArtificerTabs.nextIndex, ArtificerOptions.nextOption/matchOption,
 * ArtificerTree.nextVisible/treeAction). React owns the DOM; the vanilla
 * modules own the WAI-ARIA APG keyboard math (with inline fallback when the
 * module script hasn't attached to window yet).
 */
import * as React from 'react';
export interface TabItem {
    id: string;
    label: React.ReactNode;
    content: React.ReactNode;
    disabled?: boolean;
}
export interface TabsProps {
    items: TabItem[];
    selectedId?: string;
    defaultSelectedId?: string;
    onSelect?: (id: string) => void;
    orientation?: 'horizontal' | 'vertical';
    label: string;
    className?: string;
}
/** The ref points at the root wrapper `<div>` (tablist + panels). */
export declare const Tabs: React.ForwardRefExoticComponent<TabsProps & React.RefAttributes<HTMLDivElement>>;
export interface OptionItem {
    id: string;
    label: string;
    disabled?: boolean;
    danger?: boolean;
}
export interface ListboxProps {
    items: OptionItem[];
    selectedId?: string;
    onSelect?: (item: OptionItem) => void;
    variant?: 'listbox' | 'menu';
    label: string;
    className?: string;
}
/** The ref points at the root `role="listbox"` (or `role="menu"`) `<div>`. */
export declare const Listbox: React.ForwardRefExoticComponent<ListboxProps & React.RefAttributes<HTMLDivElement>>;
export type MenuProps = Omit<ListboxProps, 'variant'>;
/** The ref points at the root `role="menu"` `<div>`. */
export declare const Menu: React.ForwardRefExoticComponent<MenuProps & React.RefAttributes<HTMLDivElement>>;
export interface TreeNode {
    id: string;
    label: string;
    children?: TreeNode[];
}
export interface TreeProps {
    nodes: TreeNode[];
    selectedId?: string;
    defaultExpandedIds?: string[];
    onSelect?: (node: TreeNode) => void;
    label: string;
    className?: string;
}
/** The ref points at the root `role="tree"` `<ul>`. */
export declare const Tree: React.ForwardRefExoticComponent<TreeProps & React.RefAttributes<HTMLUListElement>>;
//# sourceMappingURL=interactive.d.ts.map