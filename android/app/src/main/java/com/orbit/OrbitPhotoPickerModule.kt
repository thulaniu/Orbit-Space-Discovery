package com.orbit

import android.app.Activity
import android.content.ActivityNotFoundException
import android.content.Intent
import com.facebook.react.bridge.ActivityEventListener
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

class OrbitPhotoPickerModule(private val context: ReactApplicationContext) :
  ReactContextBaseJavaModule(context), ActivityEventListener {
  private var pending: Promise? = null

  init {
    context.addActivityEventListener(this)
  }

  override fun getName() = "OrbitPhotoPicker"

  @ReactMethod
  fun open(promise: Promise) {
    if (pending != null) {
      promise.reject("PICKER_BUSY", "A photo picker is already open.")
      return
    }
    val activity = context.currentActivity
    if (activity == null) {
      promise.reject("NO_ACTIVITY", "The photo picker is unavailable.")
      return
    }
    val intent = Intent(Intent.ACTION_OPEN_DOCUMENT).apply {
      addCategory(Intent.CATEGORY_OPENABLE)
      type = "image/*"
    }
    pending = promise
    try {
      activity.startActivityForResult(intent, REQUEST_PHOTO)
    } catch (error: ActivityNotFoundException) {
      pending = null
      promise.reject("NO_PICKER", "No document picker is available.", error)
    } catch (error: SecurityException) {
      pending = null
      promise.reject("PICKER_DENIED", "The document picker could not be opened.", error)
    }
  }

  override fun onActivityResult(activity: Activity, requestCode: Int, resultCode: Int, data: Intent?) {
    if (requestCode != REQUEST_PHOTO) return
    val promise = pending ?: return
    pending = null
    if (resultCode != Activity.RESULT_OK) {
      promise.resolve(null)
      return
    }
    val uri = data?.data
    if (uri == null) {
      promise.reject("NO_PHOTO", "The selected photo could not be opened.")
      return
    }
    val result = Arguments.createMap()
    result.putString("uri", uri.toString())
    result.putString("type", context.contentResolver.getType(uri))
    promise.resolve(result)
  }

  override fun onNewIntent(intent: Intent) = Unit

  override fun invalidate() {
    context.removeActivityEventListener(this)
    pending?.reject("PICKER_CLOSED", "The photo picker was interrupted.")
    pending = null
    super.invalidate()
  }

  companion object {
    private const val REQUEST_PHOTO = 28146
  }
}
