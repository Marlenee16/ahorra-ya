declare module "*.gif" {
    const value: string;
    export default value;
  }

declare module 'react-icons/*' {
  import { ComponentType } from 'react';
  
  interface IconProps {
    size?: string | number;
    color?: string;
    className?: string;
    style?: React.CSSProperties;
  }
  
  const icon: ComponentType<IconProps>;
  export default icon;
}

declare module 'react-icons/fa' {
  import { ComponentType } from 'react';
  
  interface IconProps {
    size?: string | number;
    color?: string;
    className?: string;
    style?: React.CSSProperties;
  }
  
  export const FaEye: ComponentType<IconProps>;
  export const FaEyeSlash: ComponentType<IconProps>;
  export const FaSearch: ComponentType<IconProps>;
}

declare module 'react-icons/fc' {
  import { ComponentType } from 'react';
  
  interface IconProps {
    size?: string | number;
    color?: string;
    className?: string;
    style?: React.CSSProperties;
  }
  
  export const FcGoogle: ComponentType<IconProps>;
}

declare module 'react-icons/bs' {
  import { ComponentType } from 'react';
  
  interface IconProps {
    size?: string | number;
    color?: string;
    className?: string;
    style?: React.CSSProperties;
  }
  
  export const BsUpload: ComponentType<IconProps>;
}

declare module 'react-icons/fi' {
  import { ComponentType } from 'react';
  
  interface IconProps {
    size?: string | number;
    color?: string;
    className?: string;
    style?: React.CSSProperties;
  }
  
  export const FiUser: ComponentType<IconProps>;
  export const FiPhone: ComponentType<IconProps>;
}

declare module 'react-icons/ai' {
  import { ComponentType } from 'react';
  
  interface IconProps {
    size?: string | number;
    color?: string;
    className?: string;
    style?: React.CSSProperties;
  }
  
  export const AiOutlineMail: ComponentType<IconProps>;
}

declare module 'react-icons/io' {
  import { ComponentType } from 'react';
  
  interface IconProps {
    size?: string | number;
    color?: string;
    className?: string;
    style?: React.CSSProperties;
  }
  
  export const IoIosLink: ComponentType<IconProps>;
}