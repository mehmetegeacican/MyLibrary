import { Avatar, Button, FormControl, Input, InputAdornment, InputLabel, Stack } from '@mui/material'
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useAuthContext } from '../../../../hooks/contextHooks'
import { Person } from '@mui/icons-material';
import { useLibraryTheme } from '../../../../hooks/theme/useLibraryTheme';
import UploadButton from '../../../../components/buttons/uploadButton';
import { getUserById, updateUser } from '../../../../apis/userApis';
import { useDebounce } from '../../../../hooks/asyncHooks/useDebounce';
import { Image } from 'antd';
import { postNewImage } from '../../../../apis/imageApis';
import LockResetIcon from '@mui/icons-material/LockReset';
import ChangePasswordModal from '../modals/ChangePasswordModal';
import { useAuthForms } from '../../../../hooks/formHooks';
import { useUtils } from '../../../../hooks/utils/useUtils';
import { MESSAGE_TYPES } from '../../../../enums/enums';
import { API_GATEWAY_URL } from '../../../../apis/apiBase';

export default function ProfileForm() {
  const { user, dispatch } = useAuthContext();
  const { libTheme } = useLibraryTheme();
  const { changeUserPassword } = useAuthForms();
  const [username, setUsername] = useState(user?.email || "");
  const { renderMessage, contextHolder } = useUtils();
  const password = useRef("");
  const [passwordModalOpen, setPasswordModalOpen] = React.useState<boolean>(false);
  const [imagePath, setImagePath] = React.useState<string>(user?.imagePath || "");
  const [uploadedPicture, setUploadedPicture] = React.useState<File | null>(null);

  const debounceUsername = useDebounce(async (value: string) => {
    if (user?.id) {
      try {
        await updateUser(user.id.toString(), { username: value }, user.token);
        const updatedUser = { ...user, email: value };
        dispatch({ type: 'LOGIN', payload: updatedUser });
        localStorage.setItem('user', JSON.stringify(updatedUser));
        renderMessage(MESSAGE_TYPES.SUCCESS, 'Username changed successfully')
      } catch (error) {
        console.error("Failed to update user:", error);
        renderMessage(MESSAGE_TYPES.ERROR, 'Error occured! Could not change the username');
      }
    }
  }, 4000);

  const handleUsernameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setUsername(value);
    debounceUsername(value);
  };

  const avatarColor = useMemo(() => {
    switch (libTheme) {
      case 'primary': return '#2196f3';
      case 'secondary': return '#9c27b0';
      case 'success': return '#4caf50';
      case 'error': return '#c62828';
      case 'warning': return '#ff6f00';
      default: return 'blueviolet'
    }
  }, [libTheme]);

  useEffect(() => {
    const fetchUserData = async () => {
      if (user) {
        const res = await getUserById(user.id.toString(), user.token);
        if (res.imagePath) setImagePath(res.imagePath);
        if (res.password) password.current = res.password;
      }
    }
    fetchUserData();
  }, []);

  useEffect(() => {
    if (imagePath && uploadedPicture && user?.id) {
      const updateProfilePicture = async () => {
        try {
          await updateUser(user.id.toString(), { imagePath }, user.token);
          const formData = new FormData();
          formData.append('location', 'profilepics');
          formData.append('image', uploadedPicture);
          await postNewImage(formData, user.token);
          const updatedUser = { ...user, imagePath };
          dispatch({ type: 'LOGIN', payload: updatedUser });
          localStorage.setItem('user', JSON.stringify(updatedUser));
          renderMessage(MESSAGE_TYPES.SUCCESS, 'Profile picture updated successfully!');
        } catch (error) {
          console.error("Failed to update profile picture:", error);
          renderMessage(MESSAGE_TYPES.ERROR, 'Error occurred! Could not update the profile picture.');
        }
      };
      updateProfilePicture();
    }
  }, [imagePath]);

  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      spacing={{ xs: 2.5, sm: 4 }}
      alignItems="center"
      justifyContent="space-between"
      sx={{ width: '100%', minWidth: 0 }}
    >
      <Avatar sx={{
        height: { xs: 120, sm: 180, md: 200 },
        width: { xs: 120, sm: 180, md: 200 },
        flexShrink: 0,
        backgroundColor: avatarColor,
        transition: '0.3s ease'
      }}>
        {!imagePath && <Person sx={{ height: 90, width: 90 }} />}
        {imagePath && <Image src={`${API_GATEWAY_URL}/images/profilepics/${imagePath}`} height={200} width={200} style={{ maxWidth: '100%', objectFit: 'cover' }} />}
      </Avatar>
      <Stack spacing={{ xs: 2.5, sm: 3 }} sx={{ width: { xs: '100%', sm: '83%' }, minWidth: 0 }}>
        <FormControl variant="standard" fullWidth>
          <InputLabel htmlFor="standard-adornment-username" color={libTheme}>Username</InputLabel>
          <Input id="standard-adornment-username" color={libTheme} value={username} onChange={handleUsernameChange} />
        </FormControl>
        <FormControl variant="standard" fullWidth>
          <InputLabel htmlFor="standard-adornment-password" color={libTheme}>Password</InputLabel>
          <Input
            id="standard-adornment-password"
            color={libTheme}
            disabled
            type="password"
            value={password}
            onChange={() => console.log("password change is unavailable")}
            endAdornment={
              <InputAdornment position="end">
                <Button
                  color={libTheme}
                  size="small"
                  startIcon={<LockResetIcon />}
                  onClick={() => setPasswordModalOpen(true)}
                  sx={{ whiteSpace: 'nowrap', px: { xs: 0.5, sm: 1 } }}
                >
                  Change Password
                </Button>
              </InputAdornment>
            }
          />
        </FormControl>
        <UploadButton
          title="Upload Profile Picture"
          imageFile={uploadedPicture}
          setImageFile={setUploadedPicture}
          imagePath={imagePath}
          setImagePath={setImagePath}
        />
      </Stack>
      {passwordModalOpen &&
        <ChangePasswordModal
          open={passwordModalOpen}
          password={password.current}
          handleClose={() => setPasswordModalOpen(false)}
          handleSave={async (oldPassword: string, newPassword: string) => {
            const result = await changeUserPassword(oldPassword, newPassword);
            if (result?.status === 400 && Array.isArray(result.errors)) {
              result.errors.forEach((error: any) => renderMessage(MESSAGE_TYPES.ERROR, error.msg));
            } else if (result?.status === 400 || result?.status === 500) {
              renderMessage(MESSAGE_TYPES.ERROR, result.message);
            } else if (result?.status === 200) {
              renderMessage(MESSAGE_TYPES.SUCCESS, result.message);
              setPasswordModalOpen(false);
            }
          }}
        />
      }
      {contextHolder}
    </Stack>
  )
}
