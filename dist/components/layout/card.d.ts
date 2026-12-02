import { default as React } from 'react';
import { BlockProps } from './layoutShared';
type CardProps = BlockProps & {
    title?: string;
};
declare function Card(props: CardProps): React.ReactElement;
export { Card };
export type { CardProps };
