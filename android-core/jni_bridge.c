#include <jni.h>
#include <pthread.h>
#include <stdlib.h>
#include <string.h>
#include "jni_bridge.h"

extern char* goStartMihomo(const char* homeDir, const char* configPath, int tunFd);
extern char* goReloadMihomo(const char* configPath);
extern void goStopMihomo(void);
extern int goIsRunning(void);
extern char* goGetVersion(void);

static JavaVM* g_vm = NULL;
static pthread_mutex_t g_cb_mutex = PTHREAD_MUTEX_INITIALIZER;
static jobject g_callback = NULL;
static jmethodID g_protect_method = NULL;

JNIEXPORT jint JNICALL JNI_OnLoad(JavaVM* vm, void* reserved) {
    (void)reserved;
    g_vm = vm;
    return JNI_VERSION_1_6;
}

static void set_protect_callback(JNIEnv* env, jobject callback) {
    pthread_mutex_lock(&g_cb_mutex);
    if (g_callback != NULL) {
        (*env)->DeleteGlobalRef(env, g_callback);
        g_callback = NULL;
        g_protect_method = NULL;
    }
    if (callback != NULL) {
        jclass cls = (*env)->GetObjectClass(env, callback);
        if (cls != NULL) {
            jmethodID mid = (*env)->GetMethodID(env, cls, "protectSocket", "(I)Z");
            if (mid != NULL) {
                g_callback = (*env)->NewGlobalRef(env, callback);
                g_protect_method = mid;
            }
            (*env)->DeleteLocalRef(env, cls);
        }
    }
    pthread_mutex_unlock(&g_cb_mutex);
}

static void clear_protect_callback(JNIEnv* env) {
    pthread_mutex_lock(&g_cb_mutex);
    if (g_callback != NULL && env != NULL) {
        (*env)->DeleteGlobalRef(env, g_callback);
    }
    g_callback = NULL;
    g_protect_method = NULL;
    pthread_mutex_unlock(&g_cb_mutex);
}

int c_protect_socket(int fd) {
    if (g_vm == NULL) {
        return 0;
    }

    JNIEnv* env = NULL;
    int attached = 0;
    jint status = (*g_vm)->GetEnv(g_vm, (void**)&env, JNI_VERSION_1_6);
    if (status == JNI_EDETACHED) {
        if ((*g_vm)->AttachCurrentThread(g_vm, &env, NULL) != JNI_OK) {
            return 0;
        }
        attached = 1;
    } else if (status != JNI_OK) {
        return 0;
    }

    pthread_mutex_lock(&g_cb_mutex);
    jobject local_cb = (g_callback != NULL) ? (*env)->NewLocalRef(env, g_callback) : NULL;
    jmethodID mid = g_protect_method;
    pthread_mutex_unlock(&g_cb_mutex);

    int ok = 0;
    if (local_cb != NULL && mid != NULL) {
        jboolean res = (*env)->CallBooleanMethod(env, local_cb, mid, (jint)fd);
        if ((*env)->ExceptionCheck(env)) {
            (*env)->ExceptionClear(env);
            ok = 0;
        } else {
            ok = (res == JNI_TRUE) ? 1 : 0;
        }
        (*env)->DeleteLocalRef(env, local_cb);
    }

    if (attached) {
        (*g_vm)->DetachCurrentThread(g_vm);
    }

    return ok;
}

JNIEXPORT jstring JNICALL
Java_com_clashflow_android_vpn_MihomoBridge_nativeStart(
    JNIEnv* env,
    jclass clazz,
    jstring homeDir,
    jstring configPath,
    jint tunFd,
    jobject callback
) {
    (void)clazz;
    if (homeDir == NULL || configPath == NULL) {
        return (*env)->NewStringUTF(env, "homeDir or configPath is null");
    }

    const char* c_home = (*env)->GetStringUTFChars(env, homeDir, NULL);
    const char* c_cfg = (*env)->GetStringUTFChars(env, configPath, NULL);
    if (c_home == NULL || c_cfg == NULL) {
        if (c_home) (*env)->ReleaseStringUTFChars(env, homeDir, c_home);
        if (c_cfg) (*env)->ReleaseStringUTFChars(env, configPath, c_cfg);
        return (*env)->NewStringUTF(env, "Failed to read JNI strings");
    }

    set_protect_callback(env, callback);
    char* err = goStartMihomo(c_home, c_cfg, (int)tunFd);

    (*env)->ReleaseStringUTFChars(env, homeDir, c_home);
    (*env)->ReleaseStringUTFChars(env, configPath, c_cfg);

    if (err != NULL && err[0] != '\0') {
        clear_protect_callback(env);
        jstring jerr = (*env)->NewStringUTF(env, err);
        free(err);
        return jerr;
    }
    if (err != NULL) {
        free(err);
    }
    return (*env)->NewStringUTF(env, "");
}

JNIEXPORT jstring JNICALL
Java_com_clashflow_android_vpn_MihomoBridge_nativeReload(
    JNIEnv* env,
    jclass clazz,
    jstring configPath
) {
    (void)clazz;
    if (configPath == NULL) {
        return (*env)->NewStringUTF(env, "configPath is null");
    }
    const char* c_cfg = (*env)->GetStringUTFChars(env, configPath, NULL);
    if (c_cfg == NULL) {
        return (*env)->NewStringUTF(env, "Failed to read configPath string");
    }

    char* err = goReloadMihomo(c_cfg);
    (*env)->ReleaseStringUTFChars(env, configPath, c_cfg);

    if (err != NULL) {
        jstring jerr = (*env)->NewStringUTF(env, err);
        free(err);
        return jerr;
    }
    return (*env)->NewStringUTF(env, "");
}

JNIEXPORT void JNICALL
Java_com_clashflow_android_vpn_MihomoBridge_nativeStop(
    JNIEnv* env,
    jclass clazz
) {
    (void)clazz;
    goStopMihomo();
    clear_protect_callback(env);
}

JNIEXPORT jboolean JNICALL
Java_com_clashflow_android_vpn_MihomoBridge_nativeIsRunning(
    JNIEnv* env,
    jclass clazz
) {
    (void)env;
    (void)clazz;
    return goIsRunning() ? JNI_TRUE : JNI_FALSE;
}

JNIEXPORT jstring JNICALL
Java_com_clashflow_android_vpn_MihomoBridge_nativeGetVersion(
    JNIEnv* env,
    jclass clazz
) {
    (void)clazz;
    char* ver = goGetVersion();
    jstring jver = (*env)->NewStringUTF(env, ver ? ver : "");
    if (ver != NULL) {
        free(ver);
    }
    return jver;
}
