import { StatusIntent, IconName, IconSource, Palette } from '../../../index';
type IconSizeToken = "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl";
type IconProps = {
    name?: IconName;
    source?: IconSource;
    size?: IconSizeToken | number | "inherit";
    color?: Palette;
    intent?: StatusIntent;
    label?: string;
    className?: string;
    render?: boolean;
};
declare function Icon(props: IconProps): React.ReactElement;
export { IconSizeToken, IconProps, Icon };
