import { useEffect, useMemo } from 'react'
import { useAuthContext } from '../contextHooks';
import { OverridableStringUnion } from '@mui/types';
import { AppBarPropsColorOverrides } from '@mui/material';
import { getUserById } from '../../apis/userApis';

export const useLibraryTheme = () => {
    const { user, dispatch, themeColor } = useAuthContext();


    const fetchUserData = async (id: string, token: string) => {
        try {
            const result = await getUserById(id, token);
            dispatch({ type: 'SET_PLAN' , payload: result?.plan ?? 'default' });
            if (result.theme_color) {
                dispatch({ type: 'SET_THEME_COLOR', payload: result.theme_color });
                
            }
        } catch (e) {
            return e;
        }
    }


    useEffect(() => {
        if(user?.id && user){
            fetchUserData(user?.id.toString(),user?.token);
        }
    },[user]);

    const libTheme: OverridableStringUnion<"primary" | "secondary" | "error" | "warning" | "success" | "transparent", AppBarPropsColorOverrides> = useMemo(() => {
        switch (themeColor) {
            case 'primary':
                return 'primary';
            case 'secondary':
                return 'secondary';
            case 'error':
                return 'error';
            case 'warning':
                return 'warning';
            case 'success':
                return 'success';
            default:
                return 'secondary';
        }
    }, [themeColor]);

    return {
        libTheme
    };
}
